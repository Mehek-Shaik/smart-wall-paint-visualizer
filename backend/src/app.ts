import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import apiRoutes from './routes';
import { errorHandler } from './middlewares/error.middleware';

function isAllowedOrigin(origin: string | undefined): boolean {
  // Allow same-origin / server-to-server requests with no Origin header
  if (!origin) return true;

  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl && origin === configuredAppUrl) {
    return true;
  }

  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') {
      return true;
    }
    if (host.endsWith('.run.app') && parsed.protocol === 'https:') {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function createBackendApp(): express.Application {
  const app = express();

  // Cross-Origin Resource Sharing
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS policy.'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsers
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Static uploads directory serving with hardened headers
  const uploadsPath = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');
  if (!fs.existsSync(uploadsPath)) {
    try {
      fs.mkdirSync(uploadsPath, { recursive: true });
    } catch (e) {
      // Handled if directory exists or memory mode
    }
  }
  app.use(
    '/uploads',
    express.static(uploadsPath, {
      dotfiles: 'deny',
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Mount API routes
  app.use('/api', apiRoutes);

  // Centralized error handling
  app.use(errorHandler);

  return app;
}
