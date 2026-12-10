import express from 'express';
import cors from 'cors';
import serviceRoutes from './routes/serviceRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'servicepulse-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/services', serviceRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
