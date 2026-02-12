'use client';

import { useState } from 'react';
import type { TxSecureRecord } from '@repo/crypto';

export default function Home() {
    const [partyId, setPartyId] = useState('party_001');
    const [payload, setPayload] = useState('{\n  "amount": 100,\n  "currency": "USD"\n}');
    const [encryptedId, setEncryptedId] = useState<string | null>(null);
    const [fetchedRecord, setFetchedRecord] = useState<TxSecureRecord | null>(null);
    const [decryptedPayload, setDecryptedPayload] = useState<any | null>(null);
    const [error, setError] = useState<string | null>(null);

    const API_URL = 'http://localhost:3001';

    async function encrypt() {
        try {
            setError(null);
            const res = await fetch(`${API_URL}/tx/encrypt`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    partyId,
                    payload: JSON.parse(payload),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setEncryptedId(data.id);
        } catch (err: any) {
            setError(err.message);
        }
    }

    async function fetchRecord() {
        if (!encryptedId) return;
        try {
            setError(null);
            const res = await fetch(`${API_URL}/tx/${encryptedId}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setFetchedRecord(data);
        } catch (err: any) {
            setError(err.message);
        }
    }

    async function decrypt() {
        if (!encryptedId) return;
        try {
            setError(null);
            const res = await fetch(`${API_URL}/tx/${encryptedId}/decrypt`, {
                method: 'POST',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setDecryptedPayload(data.payload);
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <main>
            <h1>Secure Envelope Encryption Demo</h1>

            {error && (
                <div style={{ background: '#fee', color: '#c00', padding: '1rem', marginBottom: '1rem', borderRadius: '4px' }}>
                    <strong>Error:</strong> {error}
                </div>
            )}

            <section style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ccc', borderRadius: '8px' }}>
                <h2>1. Encrypt Payload</h2>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Party ID</label>
                    <input
                        value={partyId}
                        onChange={e => setPartyId(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem' }}
                    />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>JSON Payload</label>
                    <textarea
                        value={payload}
                        onChange={e => setPayload(e.target.value)}
                        rows={5}
                        style={{ width: '100%', padding: '0.5rem', fontFamily: 'monospace' }}
                    />
                </div>
                <button onClick={encrypt} style={{ padding: '0.5rem 1rem', background: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Encrypt & Save
                </button>
                {encryptedId && <p><strong>Record ID:</strong> {encryptedId}</p>}
            </section>

            <section style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ccc', borderRadius: '8px', opacity: encryptedId ? 1 : 0.5 }}>
                <h2>2. Fetch Encrypted Record</h2>
                <button onClick={fetchRecord} disabled={!encryptedId} style={{ padding: '0.5rem 1rem', background: '#222', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Fetch Record
                </button>
                {fetchedRecord && (
                    <pre style={{ background: '#f5f5f5', padding: '1rem', marginTop: '1rem', overflowX: 'auto' }}>
                        {JSON.stringify(fetchedRecord, null, 2)}
                    </pre>
                )}
            </section>

            <section style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ccc', borderRadius: '8px', opacity: encryptedId ? 1 : 0.5 }}>
                <h2>3. Decrypt Payload</h2>
                <button onClick={decrypt} disabled={!encryptedId} style={{ padding: '0.5rem 1rem', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Decrypt Payload
                </button>
                {decryptedPayload && (
                    <pre style={{ background: '#e6fffa', padding: '1rem', marginTop: '1rem' }}>
                        {JSON.stringify(decryptedPayload, null, 2)}
                    </pre>
                )}
            </section>
        </main>
    );
}
