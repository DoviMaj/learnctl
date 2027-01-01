import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { voiceFiles } from './tools/voice-files.ts';

export default defineConfig({
  // Unknown addresses are a 404 instead of the page, so the app notices that there is no API
  appType: 'mpa',
  plugins: [react(), voiceFiles()],
  server: { port: 5180 },
  build: {
    rolldownOptions: {
      output: {
        // Browsers keep the parts that a new version didn't change
        codeSplitting: {
          groups: [
            { name: 'libraries', test: /node_modules/ },
            { name: 'lessons', test: /src\/content\// },
          ],
        },
      },
    },
  },
});
