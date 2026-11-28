import { defineConfig } from 'vitest/config';

// Tests de les Security Rules. S'executen contra l'emulador de Firestore:
//   npm run test:rules
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/rules/**/*.test.ts'],
    testTimeout: 20000,
    fileParallelism: false,
  },
});
