import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AuthProvider } from './core/auth/AuthContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ErrorBoundary sectionName="Portfolio">
        <AuthProvider>
          <App />
        </AuthProvider>
      </ErrorBoundary>
    </MotionConfig>
  </StrictMode>
);
