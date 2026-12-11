import { defineConfig, mergeConfig } from 'vitest/config';
import vite from './vite.config.ts';

// DOM-only component tests (happy-dom, no browser).
export default mergeConfig(
  vite,
  defineConfig({
    resolve: { conditions: ['browser'] },
    test: { environment: 'happy-dom', include: ['tests/unit/**/*.test.svelte.ts'] },
  }),
);
