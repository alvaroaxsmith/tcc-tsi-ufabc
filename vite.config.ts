import { defineConfig } from 'vitest/config';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  base: './',
  plugins: [basicSsl()],
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    css: { include: [/app\.styles\.css/] },
  },
});
