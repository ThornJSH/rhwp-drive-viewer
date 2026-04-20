import { defineConfig } from 'vite';

export default defineConfig({
  // 정적 파일 서빙 설정
  publicDir: 'public',
  build: {
    outDir: 'dist',
  },
  server: {
    port: 3000,
    open: true,
  },
});
