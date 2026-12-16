import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const root = import.meta.dirname;
export default defineConfig({
  root,
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@capacitor/core', replacement: path.resolve(root, 'tests/qa/capacitor-core.ts') },
      { find: '@capacitor/app', replacement: path.resolve(root, 'tests/qa/capacitor-app.ts') },
      { find: '@/hooks/useArtaData', replacement: path.resolve(root, 'tests/qa/useArtaData.tsx') },
      { find: '@/hooks/useAuth', replacement: path.resolve(root, 'tests/qa/useAuth.ts') },
      { find: '@/hooks/useTheme', replacement: path.resolve(root, 'tests/qa/useTheme.ts') },
      { find: '@/hooks/useToast', replacement: path.resolve(root, 'tests/qa/useToast.ts') },
      { find: '@', replacement: path.resolve(root, 'src') },
    ],
  },
  server: { host: '127.0.0.1', port: 4201, strictPort: true },
  appType: 'mpa',
});
