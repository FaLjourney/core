<script lang="ts">
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;

	const vertex = `
		attribute vec2 position;
		void main() { gl_Position = vec4(position, 0.0, 1.0); }
	`;

	// Pixel-sort shader: kolom warna Mangga yang mengalir pelan ke bawah,
	// meniru bahan karya Valchora tanpa memakai berkas gambarnya.
	const fragment = `
		precision highp float;
		uniform vec2 resolution;
		uniform float time;

		float hash(float n) { return fract(sin(n) * 43758.5453123); }

		float noise(vec2 p) {
			vec2 i = floor(p);
			vec2 f = fract(p);
			f = f * f * (3.0 - 2.0 * f);
			return mix(
				mix(hash(i.x + i.y * 57.0), hash(i.x + 1.0 + i.y * 57.0), f.x),
				mix(hash(i.x + (i.y + 1.0) * 57.0), hash(i.x + 1.0 + (i.y + 1.0) * 57.0), f.x),
				f.y
			);
		}

		vec3 palette(float t) {
			vec3 mango = vec3(0.98, 0.55, 0.10);
			vec3 coral = vec3(0.96, 0.36, 0.42);
			vec3 plum = vec3(0.23, 0.10, 0.38);
			vec3 cream = vec3(1.0, 0.85, 0.55);
			vec3 color = mix(plum, coral, smoothstep(0.0, 0.45, t));
			color = mix(color, mango, smoothstep(0.4, 0.75, t));
			color = mix(color, cream, smoothstep(0.78, 1.0, t));
			return color;
		}

		void main() {
			vec2 uv = gl_FragCoord.xy / resolution;
			float column = floor(uv.x * 90.0);
			float columnSeed = hash(column);
			float flow = uv.y + time * (0.015 + columnSeed * 0.03);
			float streak = noise(vec2(column * 0.35, flow * 2.2));
			float wave = noise(vec2(uv.x * 3.0 + time * 0.02, uv.y * 1.4 - time * 0.01));
			float value = clamp(streak * 0.65 + wave * 0.55 + uv.x * 0.18 - 0.12, 0.0, 1.0);
			vec3 color = palette(value);
			float grain = hash(gl_FragCoord.x + gl_FragCoord.y * 131.0) * 0.05;
			gl_FragColor = vec4(color + grain - 0.025, 1.0);
		}
	`;

	onMount(() => {
		const gl = canvas.getContext('webgl', { antialias: false });
		if (!gl) return;

		const compile = (type: number, source: string) => {
			const shader = gl.createShader(type);
			if (!shader) return null;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
		};

		const program = gl.createProgram();
		const vertexShader = compile(gl.VERTEX_SHADER, vertex);
		const fragmentShader = compile(gl.FRAGMENT_SHADER, fragment);
		if (!program || !vertexShader || !fragmentShader) return;
		gl.attachShader(program, vertexShader);
		gl.attachShader(program, fragmentShader);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
		gl.useProgram(program);

		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const position = gl.getAttribLocation(program, 'position');
		gl.enableVertexAttribArray(position);
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

		const resolution = gl.getUniformLocation(program, 'resolution');
		const time = gl.getUniformLocation(program, 'time');
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let frame = 0;
		const draw = (now: number) => {
			const width = canvas.clientWidth;
			const height = canvas.clientHeight;
			if (width && height && (canvas.width !== width || canvas.height !== height)) {
				canvas.width = width;
				canvas.height = height;
				gl.viewport(0, 0, width, height);
			}
			gl.uniform2f(resolution, canvas.width, canvas.height);
			gl.uniform1f(time, reducedMotion ? 12 : now / 1000);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			if (!reducedMotion) frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(frame);
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		background: linear-gradient(115deg, #3b1a5e, #f45d6a 45%, #fa8c1a 80%);
	}
</style>
