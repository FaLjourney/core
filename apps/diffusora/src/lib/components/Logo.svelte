<!-- Ukurannya ikut --logo milik pembungkusnya. -->
<svg viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true">
	<rect class="paper" width="28" height="28" />
	<path class="shadow" fill-rule="evenodd" d="M7 7H19V9H21V16H17V23H7ZM12 11V19H16V11Z" />
	<path class="letter" fill-rule="evenodd" d="M6 6H18V8H20V16H17V22H6ZM11 10V18H15V10Z" />
	<rect class="square" x="18" y="17" width="5" height="5" />
</svg>

<style>
	svg {
		flex: none;
		width: var(--logo);
		height: var(--logo);
	}

	.paper {
		fill: var(--color-text);
	}

	.letter {
		fill: var(--color-background);
	}

	.shadow {
		fill: var(--indigo);
		opacity: 0.65;
	}

	.square {
		fill: var(--violet);
	}
</style>
