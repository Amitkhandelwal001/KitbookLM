import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.tsx';
import './index.css';

// Apply dark mode globally
document.documentElement.classList.add('dark');

// After a new deploy, an open tab may ask for page files that no longer exist: reload to get the new ones
window.addEventListener('vite:preloadError', () => window.location.reload());

declare global {
  interface Window {
    EXCALIDRAW_ASSET_PATH?: string;
  }
}

// Whiteboard fonts come from this site (see vite.config.ts), not a CDN. Must be set before Excalidraw loads
window.EXCALIDRAW_ASSET_PATH = '/';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
