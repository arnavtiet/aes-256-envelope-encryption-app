# Secure Envelope Encryption System

A TurboRepo monorepo implementation of an envelope encryption system using Node.js crypto, Fastify, and Next.js.

## Structure

- `apps/web`: Next.js frontend (Port 3000)
- `apps/api`: Fastify backend (Port 3001)
- `packages/crypto`: Shared library implementing AES-256-GCM envelope encryption

## Prerequisites

- Node.js 20+
- pnpm

## Setup

1.  **Install dependencies**:
    ```bash
    pnpm install
    ```

2.  **Environment Variables**:
    Copy `.env.example` to `.env` in the root directory:
    ```bash
    cp .env.example .env
    ```
    Ensure `MASTER_KEY` is set to a 32-byte hex string.

3.  **Run Locally**:
    ```bash
    pnpm dev
    ```
    - Frontend: [http://localhost:3000](http://localhost:3000)
    - Backend: [http://localhost:3001](http://localhost:3001)

## Testing

Run unit tests for the crypto package:
```bash
pnpm test
```

## Deployment (Vercel)

1.  Push to GitHub.
2.  Import the project into Vercel.
3.  Vercel should automatically detect the TurboRepo monorepo.
4.  Configure the Environment Variables (`MASTER_KEY`) in the Vercel dashboard.
5.  Deploy.

## API Endpoints

-   `POST /tx/encrypt`: Encrypts a payload.
-   `GET /tx/:id`: Retrieves an encrypted record.
-   `POST /tx/:id/decrypt`: Decrypts a record.

## Encryption Implementation

1.  **DEK Generation**: 32 random bytes.
2.  **Payload Encryption**: AES-256-GCM with DEK (12-byte nonce, 16-byte tag).
3.  **Key Wrapping**: DEK is encrypted with the Master Key using AES-256-GCM.
