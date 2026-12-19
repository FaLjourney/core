<script lang="ts">
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';

	let { children } = $props();
</script>

<main>
	{@render children()}
</main>

<style>
	:global(:root) {
		--color-bg: #fafafa;
		--color-surface: #ffffff;
		--color-text: #171717;
		--color-muted: #525252;
		--color-border: #e5e5e5;
		--color-accent: #4f46e5;
		--color-on-accent: #ffffff;
		color-scheme: light;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--color-bg: #0a0a0a;
			--color-surface: #171717;
			--color-text: #fafafa;
			--color-muted: #a3a3a3;
			--color-border: #262626;
			--color-accent: #818cf8;
			--color-on-accent: #171717;
			color-scheme: dark;
		}
	}

	:global(body) {
		margin: 0;
		font-family: 'Inter Variable', system-ui, sans-serif;
		color: var(--color-text);
		background: var(--color-bg);
	}

	:global(code) {
		font-family: 'JetBrains Mono Variable', monospace;
	}

	main {
		max-width: 64rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
</style>
