<script lang="ts">
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;

	const vertex = `
		attribute vec2 position;
		void main() { gl_Position = vec4(position, 0.0, 1.0); }
	`;

	// Shader modul dither: kisi kotak seperti modul QR yang larut jadi
	// halftone cetak, warna Bara. Bahannya bahasa QR sendiri.
	const fragment = `
		precision highp float;
		uniform vec2 resolution;
		uniform float time;

		float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

		float noise(vec2 p) {
			vec2 i = floor(p);
			vec2 f = fract(p);
			f = f * f * (3.0 - 2.0 * f);
			return mix(
				mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
				mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
				f.y
			);
		}

		vec3 palette(float t) {
			vec3 maroon = vec3(0.16, 0.03, 0.05);
			vec3 red = vec3(0.72, 0.10, 0.08);
			vec3 orange = vec3(0.94, 0.42, 0.10);
			vec3 amber = vec3(0.99, 0.76, 0.25);
			vec3 color = mix(maroon, red, smoothstep(0.05, 0.45, t));
			color = mix(color, orange, smoothstep(0.42, 0.75, t));
			color = mix(color, amber, smoothstep(0.76, 1.0, t));
			return color;
		}

		void main() {
			vec2 uv = gl_FragCoord.xy / resolution;
			float cells = 42.0;
			vec2 grid = vec2(uv.x * cells * resolution.x / resolution.y, uv.y * cells);
			vec2 cell = floor(grid);
			vec2 local = fract(grid);
			float field = noise(cell * 0.14 + vec2(time * 0.03, -time * 0.02));
			field = field * 0.75 + noise(uv * 3.0 + time * 0.015) * 0.45;
			float threshold = hash(cell) * 0.55;
			float on = step(threshold, field - 0.18);
			float inset = step(0.08, local.x) * step(local.x, 0.92) * step(0.08, local.y) * step(local.y, 0.92);
			vec3 ground = palette(field * 0.35);
			vec3 module = palette(clamp(field, 0.0, 1.0));
			vec3 color = mix(ground, module, on * inset);
			gl_FragColor = vec4(color, 1.0);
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
		background: linear-gradient(115deg, #29080d, #b81a14 50%, #f06b1a 85%);
	}
</style>
