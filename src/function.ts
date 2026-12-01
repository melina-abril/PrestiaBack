import type { Express } from 'express';
import { onRequest } from 'firebase-functions/v2/https';

/**
 * Despliegue en Cloud Functions (Firebase Hosting reenvía /api/** a esta function). La app se arma recién en la
 * primera request: así el análisis del deploy no evalúa config/. Se llama prestiaApi (codebase "prestia") porque el
 * proyecto rh-smart-portal-cola-dev ya tiene la function "api" de RHSmartBack. La configuración sale de .env.<proyecto>.
 */
let app: Promise<Express> | undefined;

export const prestiaApi = onRequest(
  { region: 'us-central1', invoker: 'public', memory: '256MiB' },
  async (req, res) => {
    app ??= import('./app.js').then(({ createApp }) => createApp());
    (await app)(req, res);
  },
);
