import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import { registerRoutes } from './routes.js';

dotenv.config({ path: '../../.env' });

const server: FastifyInstance = Fastify({
    logger: true
});

server.register(cors, {
    origin: '*', // For development only, restricted in production
    methods: ['GET', 'POST', 'PUT', 'DELETE']
});

registerRoutes(server);

const start = async () => {
    try {
        const port = parseInt(process.env.PORT || '3001');
        await server.listen({ port, host: '0.0.0.0' });
        console.log(`Server listening on port ${port}`);
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};

start();
