import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { voiceFiles } from '../voice-files.ts';

export default defineConfig({
  root: new URL('../..', import.meta.url).pathname,
  // Its own cache, so that it doesn't get in the way of a running app
  cacheDir: 'node_modules/.vite-animation-preview',
  appType: 'mpa',
  plugins: [react(), voiceFiles()],
  server: { port: 5191, strictPort: true },
});
