import { CryptoError } from './types.js';

export function validateHex(value: string, byteLength: number, fieldName: string): Buffer {
    if (!/^[0-9a-fA-F]+$/.test(value)) {
        throw new CryptoError(`Invalid hex format for ${fieldName}`, 'INVALID_HEX');
    }
    const buffer = Buffer.from(value, 'hex');
    if (buffer.length !== byteLength) {
        throw new CryptoError(`${fieldName} must be ${byteLength} bytes, got ${buffer.length}`, 'INVALID_LENGTH');
    }
    return buffer;
}

export function validateMasterKey(key: string): Buffer {
    return validateHex(key, 32, 'Master Key');
}

export function validateNonce(nonce: string, fieldName: string = 'Nonce'): Buffer {
    return validateHex(nonce, 12, fieldName);
}

export function validateTag(tag: string, fieldName: string = 'Auth Tag'): Buffer {
    return validateHex(tag, 16, fieldName);
}
