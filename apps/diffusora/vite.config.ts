import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// SvelteKit 3 dikonfigurasi lewat plugin Vite; tidak ada svelte.config.js.
export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ fallback: '404.html' }),
			// Aset beralamat absolut supaya 404.html tetap utuh di alamat bertingkat.
			paths: { relative: false }
		})
	],
	test: { include: ['src/**/*.test.ts'] }
});
