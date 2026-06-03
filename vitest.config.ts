import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// tsconfig의 "@/*" → "./src/*" alias를 vitest에서도 해석하기 위한 최소 설정.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
