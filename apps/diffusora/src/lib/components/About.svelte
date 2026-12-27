<script lang="ts">
	import type { Tone } from '../highlight';
	import type { Text } from '../text';

	let { t }: { t: Text } = $props();

	const numbers: [Tone, string, string, string][] = $derived([
		['x', 'Offset X', '72px', t.xNote],
		['y', 'Offset Y', '56px', t.yNote],
		['blur', 'Blur', '40px', t.blurNote],
		['spread', 'Spread', '12px', t.spreadNote],
		['opacity', 'Opacity', '34%', t.opacityNote]
	]);
	const facts = $derived([
		[t.about1, t.about1Body],
		[t.about2, t.about2Body],
		[t.about3, t.about3Body]
	]);
</script>

{#snippet chip(tone: Tone, x: number, y: number, value: string)}
	<g data-tone={tone} transform="translate({x} {y})">
		<rect class="chip" width={value.length * 11 + 14} height="28" rx="6" />
		<text x="7" y="20">{value}</text>
	</g>
{/snippet}

<section class="about" aria-labelledby="judul-tentang">
	<!-- Digambar dengan angka yang sama persis: box-shadow 72px 56px 40px 12px, opacity 34%. -->
	<svg viewBox="84 32 492 384" aria-hidden="true">
		<filter id="buram" x="-30%" y="-30%" width="160%" height="160%">
			<feGaussianBlur stdDeviation="20" />
		</filter>
		<rect
			x="170"
			y="104"
			width="284"
			height="194"
			rx="30"
			fill="#1a1325"
			fill-opacity="0.34"
			filter="url(#buram)"
		/>
		<path class="guide" d="M182 116h260v170H182z" />
		<rect x="110" y="60" width="260" height="170" rx="18" fill="#ffffff" />

		<path data-tone="x" d="M110 236v136M182 292v80M110 364h72" />
		<path data-tone="y" d="M376 60h120M448 116h48M488 60v56" />
		<path data-tone="blur" d="M296 298h28M296 338h28M310 298v40" />
		<path data-tone="spread" d="M442 188v28M454 188v28M442 202h12" />
		<path data-tone="opacity" d="M412 262h70" />
		<circle data-tone="opacity" cx="412" cy="262" r="5" />

		{@render chip('x', 124, 376, '72px')}
		{@render chip('y', 500, 74, '56px')}
		{@render chip('blur', 332, 304, '40px')}
		{@render chip('spread', 466, 188, '12px')}
		{@render chip('opacity', 484, 248, '34%')}
	</svg>
	<div>
		<h2 class="section-title" id="judul-tentang">{t.aboutTitle}</h2>
		<p>{t.aboutBody}</p>
		<dl>
			{#each numbers as [tone, name, value, note] (tone)}
				<div data-tone={tone}>
					<dt><mark>{value}</mark> {name}</dt>
					<dd>{note}</dd>
				</div>
			{/each}
		</dl>
	</div>
	<ul>
		{#each facts as [title, body] (title)}
			<li>
				<h3>{title}</h3>
				<p>{body}</p>
			</li>
		{/each}
	</ul>
</section>

<style>
	.about {
		display: grid;
		gap: 32px 64px;
		align-items: center;
		max-width: 76rem;
		margin: 0 auto;
		padding-block: 40px 56px;
	}

	svg {
		width: 100%;
		border-radius: 12px;
		background: light-dark(#f3f1f8, #d9d4e6);
	}

	path {
		fill: none;
		stroke: var(--tone);
		stroke-width: 2;
	}

	.guide {
		stroke: #1a1325;
		stroke-width: 1;
		stroke-dasharray: 3 5;
		opacity: 0.45;
	}

	circle,
	.chip {
		fill: var(--tone);
	}

	text {
		fill: var(--on-tone);
		font: 600 18px var(--font-mono);
	}

	p {
		margin: 16px 0 0;
		color: var(--color-muted);
		font-size: 1rem;
		line-height: 1.6;
	}

	dl {
		display: grid;
		gap: 12px;
		margin: 24px 0 0;
	}

	dl > div {
		display: grid;
		gap: 2px 20px;
	}

	dt {
		font-weight: 700;
	}

	dt mark {
		display: inline-block;
		width: 4ch;
		margin-right: 6px;
		padding: 2px 6px;
		border-radius: 4px;
		background: var(--tone);
		color: var(--on-tone);
		font: 600 0.8125rem / 1.4 var(--font-mono);
		text-align: center;
	}

	dd {
		margin: 0;
		color: var(--color-muted);
	}

	ul {
		display: grid;
		gap: 20px 40px;
		margin: 0;
		padding: 24px 0 0;
		border-top: 1px solid var(--color-border);
		list-style: none;
	}

	h3 {
		margin: 0;
		font-size: 1rem;
	}

	li p {
		margin-top: 4px;
		font-size: 0.875rem;
	}

	@media (width >= 768px) {
		.about {
			padding: 104px 32px 88px;
		}

		dl > div {
			grid-template-columns: 172px minmax(0, 1fr);
			align-items: baseline;
		}

		ul {
			grid-column: 1 / -1;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			margin-top: 24px;
		}
	}

	@media (width >= 1024px) {
		.about {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
	}
</style>
