/**
 * Birdcoder PC Electron Main Process Entry (Host Shell Reference)
 * Keeps Chromium hardened with contextIsolation: true and sandbox: true.
 */
export interface ElectronWindowSpec {
  title: string;
  devServerUrl: string;
  prodHtmlEntry: string;
  minWidth: number;
  minHeight: number;
  webPreferences: {
    contextIsolation: boolean;
    nodeIntegration: boolean;
    sandbox: boolean;
  };
  allowedExternalProtocols: string[];
}

export const BIRDCODER_ELECTRON_WINDOW_SPEC: ElectronWindowSpec = {
  title: 'Birdcoder',
  devServerUrl: 'http://127.0.0.1:3000',
  prodHtmlEntry: '../../dist/index.html',
  minWidth: 1024,
  minHeight: 700,
  webPreferences: {
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
  },
  allowedExternalProtocols: ['https:', 'http:', 'birdcoder:'],
};
