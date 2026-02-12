import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import { TxSecureRecord, EncryptInput, DecryptInput, CryptoError } from './types.js';
import { validateMasterKey, validateNonce, validateTag } from './validation.js';

const ALGORITHM = 'aes-256-gcm';

export function getMasterKey(): string {
    const key = process.env.MASTER_KEY;
    if (!key) {
        throw new CryptoError('Master key not found in environment', 'MISSING_MASTER_KEY');
    }
    return key;
}

function encryptBuffer(data: Buffer, key: Buffer): { ciphertext: string; nonce: string; tag: string } {
    const nonce = randomBytes(12);
    const cipher = createCipheriv(ALGORITHM, key, nonce);

    const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
    const tag = cipher.getAuthTag();

    return {
        ciphertext: ciphertext.toString('hex'),
        nonce: nonce.toString('hex'),
        tag: tag.toString('hex')
    };
}

function decryptBuffer(ciphertextHex: string, key: Buffer, nonceHex: string, tagHex: string): Buffer {
    const ciphertext = Buffer.from(ciphertextHex, 'hex');
    const nonce = validateNonce(nonceHex);
    const tag = validateTag(tagHex);

    const decipher = createDecipheriv(ALGORITHM, key, nonce);
    decipher.setAuthTag(tag);

    try {
        return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    } catch (error) {
        throw new CryptoError('Decryption failed: Integrity check failed', 'DECRYPTION_FAILED');
    }
}

export function encryptPayload(input: EncryptInput): TxSecureRecord {
    const masterKeyHex = input.masterKeyHex || getMasterKey();
    const masterKey = validateMasterKey(masterKeyHex);

    // 1. Generate DEK
    const dek = randomBytes(32);

    // 2. Encrypt Payload with DEK
    const payloadBuffer = Buffer.from(JSON.stringify(input.payload), 'utf-8');
    const { ciphertext: payloadCt, nonce: payloadNonce, tag: payloadTag } = encryptBuffer(payloadBuffer, dek);

    // 3. Wrap DEK with Master Key
    const { ciphertext: dekWrapped, nonce: dekWrapNonce, tag: dekWrapTag } = encryptBuffer(dek, masterKey);

    return {
        id: randomBytes(16).toString('hex'),
        partyId: input.partyId,
        createdAt: new Date().toISOString(),

        payload_nonce: payloadNonce,
        payload_ct: payloadCt,
        payload_tag: payloadTag,

        dek_wrap_nonce: dekWrapNonce,
        dek_wrapped: dekWrapped,
        dek_wrap_tag: dekWrapTag,

        alg: 'AES-256-GCM',
        mk_version: 1
    };
}

export function decryptPayload(input: DecryptInput): Record<string, unknown> {
    const masterKeyHex = input.masterKeyHex || getMasterKey();
    const masterKey = validateMasterKey(masterKeyHex);
    const { record } = input;

    if (record.alg !== 'AES-256-GCM') {
        throw new CryptoError(`Unsupported algorithm: ${record.alg}`, 'UNSUPPORTED_ALGORITHM');
    }

    // 1. Unwrap DEK
    const dek = decryptBuffer(
        record.dek_wrapped,
        masterKey,
        record.dek_wrap_nonce,
        record.dek_wrap_tag
    );

    // 2. Decrypt Payload
    const payloadBuffer = decryptBuffer(
        record.payload_ct,
        dek,
        record.payload_nonce,
        record.payload_tag
    );

    try {
        return JSON.parse(payloadBuffer.toString('utf-8'));
    } catch (error) {
        throw new CryptoError('Failed to parse decrypted payload as JSON', 'INVALID_JSON');
    }
}
