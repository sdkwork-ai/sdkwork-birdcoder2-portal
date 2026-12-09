import { createRoot } from 'react-dom/client';
import { initializeBirdcoderRuntime } from './bootstrap/runtime';
import App from './App';
import './index.css';

initializeBirdcoderRuntime();

createRoot(document.getElementById('root')!).render(<App />);
