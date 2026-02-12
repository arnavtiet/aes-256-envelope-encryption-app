import { FastifyInstance } from 'fastify';
import { encryptPayload, decryptPayload, CryptoError } from '@repo/crypto';
import { db } from './store.js';

interface EncryptBody {
    partyId: string;
    payload: Record<string, unknown>;
}

interface IdParams {
    id: string;
}

export function registerRoutes(server: FastifyInstance) {

    // POST /tx/encrypt
    server.post<{ Body: EncryptBody }>('/tx/encrypt', async (request, reply) => {
        const { partyId, payload } = request.body;

        if (!partyId || !payload) {
            return reply.code(400).send({ error: 'Missing partyId or payload' });
        }

        try {
            const record = encryptPayload({ partyId, payload });
            db.save(record);
            return reply.code(201).send({ id: record.id });
        } catch (error) {
            request.log.error(error);
            if (error instanceof CryptoError) {
                return reply.code(400).send({ error: error.message, code: error.code });
            }
            return reply.code(500).send({ error: 'Internal Server Error' });
        }
    });

    // GET /tx/:id
    server.get<{ Params: IdParams }>('/tx/:id', async (request, reply) => {
        const { id } = request.params;
        const record = db.get(id);

        if (!record) {
            return reply.code(404).send({ error: 'Transaction not found' });
        }

        return reply.send(record);
    });

    // POST /tx/:id/decrypt
    server.post<{ Params: IdParams }>('/tx/:id/decrypt', async (request, reply) => {
        const { id } = request.params;
        const record = db.get(id);

        if (!record) {
            return reply.code(404).send({ error: 'Transaction not found' });
        }

        try {
            const decryptedPayload = decryptPayload({ record });
            return reply.send({ payload: decryptedPayload });
        } catch (error) {
            request.log.error(error);
            if (error instanceof CryptoError) {
                // Return 400 for bad requests (tampered data, etc), but hide sensitive details if needed
                return reply.code(400).send({ error: error.message, code: error.code });
            }
            return reply.code(500).send({ error: 'Decryption failed' });
        }
    });
}
