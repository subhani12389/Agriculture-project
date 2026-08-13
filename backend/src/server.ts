import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import authRoutes from './routes/authRoutes';
import profileRoutes from './routes/profileRoutes';
import projectRoutes from './routes/projectRoutes';
import applicationRoutes from './routes/applicationRoutes';
import messageRoutes from './routes/messageRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';
import aiRoutes from './routes/aiRoutes';
import { store } from './services/store';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Database Connection Attempt (Optional fallback to Seeded Store)
const MONGODB_URI = process.env.MONGODB_URI;
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('[CinePrime] Connected to MongoDB Atlas'))
    .catch((err: any) => console.warn('[CinePrime] MongoDB Connection Warning (Using Seed Store):', err.message));
} else {
  console.log('[CinePrime] MONGODB_URI not supplied. Operating with high-performance Seeded Store Engine.');
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/talents', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/vacancies', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// General Platform Stats Endpoint
app.get('/api/stats', (req, res) => {
  res.status(200).json({
    success: true,
    platform: 'CinePrime Talent & Project Hiring Portal',
    metrics: {
      totalUsers: store.users.length,
      totalTalents: store.users.filter(u => u.role === 'talent').length,
      totalProjects: store.projects.length,
      activeVacancies: store.vacancies.filter(v => v.status === 'open').length,
      totalApplications: store.applications.length,
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', app: 'CinePrime Express Backend API v1.0' });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[CinePrime Error]:', err);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`[CinePrime Backend] Express server active on http://localhost:${port}`);
  });
}

export default app;
