export type TxSecureRecord = {
    id: string;
    partyId: string;
    createdAt: string;

    payload_nonce: string; // 12 bytes hex
    payload_ct: string;
    payload_tag: string; // 16 bytes hex

    dek_wrap_nonce: string; // 12 bytes hex
    dek_wrapped: string;
    dek_wrap_tag: string; // 16 bytes hex

    alg: "AES-256-GCM";
    mk_version: 1;
};

export interface EncryptInput {
    partyId: string;
    payload: Record<string, unknown>;
    masterKeyHex?: string; // Optional, can be injected or read from env
}

export interface DecryptInput {
    record: TxSecureRecord;
    masterKeyHex?: string;
}

export class CryptoError extends Error {
    constructor(message: string, public code: string) {
        super(message);
        this.name = 'CryptoError';
    }
}
