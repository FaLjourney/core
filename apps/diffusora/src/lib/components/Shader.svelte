<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
	const FRAGMENT = `precision mediump float;
		uniform vec2 r;uniform float t;
		float wave(vec2 uv,float f,float s){return sin(uv.x*f+t*s+sin(uv.y*f*0.7-t*s*0.6)*1.4)*0.5+0.5;}
		void main(){
			vec2 uv=gl_FragCoord.xy/r;
			float a=wave(uv,3.0,0.16);
			float b=wave(uv+vec2(0.35,0.2),5.0,-0.11);
			float glow=pow(max(0.0,1.0-distance(uv,vec2(0.72,0.24))),2.4);
			// violet, indigo, dan sky dari palet di app.css
			vec3 deep=vec3(0.12,0.03,0.26);
			vec3 violet=vec3(0.455,0.0,0.722);
			vec3 indigo=vec3(0.369,0.376,0.808);
			vec3 sky=vec3(0.306,0.659,0.871);
			vec3 col=mix(deep,violet,a);
			col=mix(col,indigo,b*0.7);
			col=mix(col,sky,glow*0.9);
			gl_FragColor=vec4(col,1.0);
		}`;

	/** Senja bergerak untuk menguji bayangan; diam bila pengguna meminta gerak dikurangi. */
	const dusk: Attachment<HTMLCanvasElement> = (canvas) => {
		const gl = canvas.getContext('webgl');
		if (!gl) return;
		const program = gl.createProgram();
		for (const [type, source] of [
			[gl.VERTEX_SHADER, VERTEX],
			[gl.FRAGMENT_SHADER, FRAGMENT]
		] as const) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.linkProgram(program);
		gl.useProgram(program);

		// Satu segitiga besar menutup seluruh kanvas.
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const position = gl.getAttribLocation(program, 'p');
		gl.enableVertexAttribArray(position);
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

		const resolution = gl.getUniformLocation(program, 'r');
		const time = gl.getUniformLocation(program, 't');
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let frame = requestAnimationFrame(function draw(now) {
			const scale = Math.min(devicePixelRatio || 1, 2);
			const width = Math.floor(canvas.clientWidth * scale);
			const height = Math.floor(canvas.clientHeight * scale);
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
				gl.viewport(0, 0, width, height);
			}
			gl.uniform2f(resolution, width, height);
			gl.uniform1f(time, still ? 12 : now / 1000);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			if (!still) frame = requestAnimationFrame(draw);
		});
		return () => cancelAnimationFrame(frame);
	};
</script>

<canvas {@attach dusk} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
</style>
