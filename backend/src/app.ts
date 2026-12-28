import path from 'path';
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
const isProduction = process.env.NODE_ENV === 'production';

// The host's proxy sits in front of the app when live, so take the visitor's IP from what it reports
if (isProduction) app.set('trust proxy', 1);

// Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false, // allow images to load
    // YouTube refuses to play embedded videos when it can't see which site they are on
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'frame-src': ['https://www.youtube.com'],
        // Whiteboard fonts come from this site; esm.sh is Excalidraw's backup (and has the Chinese font we leave out)
        'font-src': ["'self'", 'data:', 'https://esm.sh'],
        // data: and blob: are for pictures and exports in the whiteboard
        'connect-src': ["'self'", 'data:', 'blob:'],
        'worker-src': ["'self'", 'blob:'],
        'upgrade-insecure-requests': null, // the host already redirects to HTTPS
      },
    },
  })
);
app.use(cors({ origin: FRONTEND_URL, credentials: true, maxAge: 7200 })); // credentials: send the session cookie

// Better Auth reads the raw request body, so it must be mounted before express.json()
app.all(
  '/api/auth/{*any}',
  (req, _res, next) => {
    // Better Auth only sees headers, so pass it the IP Express resolved (replaces anything the client sent)
    // Render is behind Cloudflare, which always sets cf-connecting-ip to the visitor's IP
    req.headers[CLIENT_IP_HEADER] = (process.env.RENDER && req.get('cf-connecting-ip')) || req.ip;
    next();
  },
  toNodeHandler(auth)
);

app.use('/api/whiteboard', express.json({ limit: '10mb' })); // drawings can include pictures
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

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ status: 'fail', message: 'Not found' });
});

// When live, serve the built frontend from here too, so everything is on one URL
if (isProduction) {
  const frontend = path.join(__dirname, '../../frontend/dist');

  // File names in /assets change with every build, so browsers can keep them forever
  app.use('/assets', express.static(path.join(frontend, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use('/assets', (_req: Request, res: Response) => {
    res.sendStatus(404);
  });
  app.use(express.static(frontend, { index: false }));
  app.get('/{*path}', (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-cache').sendFile(path.join(frontend, 'index.html'));
  });
}

// Global Error Handler
app.use(globalErrorHandler);

export default app;
