import { createRoot } from 'react-dom/client';
import { bootstrapDownloadCatalog } from './bootstrap/downloads';
import { initializeBirdcoderRuntime } from './bootstrap/runtime';
import App from './App';
import './index.css';

const runtime = initializeBirdcoderRuntime();

async function bootstrap(): Promise<void> {
  await bootstrapDownloadCatalog(runtime.environment);
  const container = document.getElementById('root');
  if (!container) {
    throw new Error('root container #root is missing from index.html');
  }
  createRoot(container).render(<App />);
}

void bootstrap();
