import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { toNodeHandler } from 'better-auth/node';
import { auth, CLIENT_IP_HEADER, FRONTEND_URL } from './config/auth.config';
import uploadRoutes from './routes/upload.routes';
import chatRoutes from './routes/chat.routes';
import podcastRoutes from './routes/podcast.routes';
import studyRoutes from './routes/study.routes';
import searchRoutes from './routes/search.routes';
import whiteboardRoutes from './routes/whiteboard.routes';
import videoRoutes from './routes/video.routes';
import calendarRoutes from './routes/calendar.routes';
import chatbotRoutes from './routes/simpleChatbot.routes';
import { globalErrorHandler } from './middleware/error.middleware';

const app = express();

// Middlewares
app.use(helmet({ crossOriginResourcePolicy: false })); // allow images to load
app.use(cors({ origin: FRONTEND_URL, credentials: true, maxAge: 7200 })); // credentials: send the session cookie

// Better Auth reads the raw request body, so it must be mounted before express.json()
app.all(
  '/api/auth/{*any}',
  (req, _res, next) => {
    // Better Auth only sees headers, so pass it the IP Express resolved (replaces anything the client sent)
    req.headers[CLIENT_IP_HEADER] = req.ip;
    next();
  },
  toNodeHandler(auth)
);

app.use(express.json());

// Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/podcast', podcastRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/whiteboard', whiteboardRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'success', message: 'API is healthy' });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
