import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    test: {
        include: ['resources/js/**/*.test.{ts,tsx}'],
        environment: 'jsdom',
        setupFiles: ['resources/js/testSetup.ts'],
        restoreMocks: true,
    },
});
