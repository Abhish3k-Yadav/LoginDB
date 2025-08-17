import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { authRouter } from './routes/authRoutes.js';
import { employeeRouter } from './routes/employeeRoutes.js';

export async function createApp({ connectDB }) {
  if (connectDB) {
    // Only connect if not already connected (useful for tests with in-memory server)
    if (mongoose.connection.readyState === 0) {
      await connectDB();
    }
  }
  const app = express();
  // Restrictive CORS based on env list
  const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim());
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(helmet());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan('dev'));

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const uploadsPath = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath);
  app.use('/uploads', express.static(uploadsPath));

  app.use('/api', authRouter);
  app.use('/api', employeeRouter);

  app.get('/api/health', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const state = states[mongoose.connection.readyState] || 'unknown';
    res.json({
      status: 'ok',
      dbState: state,
      dbName: mongoose.connection.name,
      host: mongoose.connection.host,
    });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large' });
    }
    if (err.message === 'Only jpg/png allowed') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message || 'Server Error' });
  });

  return app;
}
