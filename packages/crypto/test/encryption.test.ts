import { describe, it, expect } from 'vitest';
import { encryptPayload, decryptPayload } from '../src/index';

describe('Envelope Encryption', () => {
    const validMasterKey = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f';
    const payload = { amount: 100, currency: 'USD' };
    const partyId = 'party_123';

    it('should encrypt and decrypt successfully', () => {
        const encrypted = encryptPayload({ partyId, payload, masterKeyHex: validMasterKey });

        expect(encrypted.id).toBeDefined();
        expect(encrypted.payload_nonce).toHaveLength(24); // 12 bytes hex
        expect(encrypted.payload_tag).toHaveLength(32); // 16 bytes hex
        expect(encrypted.dek_wrap_nonce).toHaveLength(24);
        expect(encrypted.dek_wrap_tag).toHaveLength(32);

        const decrypted = decryptPayload({ record: encrypted, masterKeyHex: validMasterKey });
        expect(decrypted).toEqual(payload);
    });

    it('should fail with invalid master key length', () => {
        expect(() => {
            encryptPayload({ partyId, payload, masterKeyHex: 'deadbeef' });
        }).toThrow(/Master Key must be 32 bytes/);
    });

    it('should fail with invalid hex in nonce', () => {
        const encrypted = encryptPayload({ partyId, payload, masterKeyHex: validMasterKey });
        encrypted.payload_nonce = 'not-a-hex-string';

        expect(() => {
            decryptPayload({ record: encrypted, masterKeyHex: validMasterKey });
        }).toThrow(/Invalid hex format/);
    });

    it('should fail when ciphertext is tampered', () => {
        const encrypted = encryptPayload({ partyId, payload, masterKeyHex: validMasterKey });

        // Tamper with last byte of ciphertext
        const ctBuffer = Buffer.from(encrypted.payload_ct, 'hex');
        ctBuffer[ctBuffer.length - 1] ^= 1;
        encrypted.payload_ct = ctBuffer.toString('hex');

        expect(() => {
            decryptPayload({ record: encrypted, masterKeyHex: validMasterKey });
        }).toThrow(/Decryption failed/);
    });

    it('should fail when tag is tampered', () => {
        const encrypted = encryptPayload({ partyId, payload, masterKeyHex: validMasterKey });

        // Tamper with last byte of tag
        const tagBuffer = Buffer.from(encrypted.payload_tag, 'hex');
        tagBuffer[tagBuffer.length - 1] ^= 1;
        encrypted.payload_tag = tagBuffer.toString('hex');

        expect(() => {
            decryptPayload({ record: encrypted, masterKeyHex: validMasterKey });
        }).toThrow(/Decryption failed/);
    });

    it('should fail when master key is incorrect', () => {
        const encrypted = encryptPayload({ partyId, payload, masterKeyHex: validMasterKey });
        const wrongKey = '101112131415161718191a1b1c1d1e1f000102030405060708090a0b0c0d0e0f';

        expect(() => {
            decryptPayload({ record: encrypted, masterKeyHex: wrongKey });
        }).toThrow(/Decryption failed/);
    });
});
