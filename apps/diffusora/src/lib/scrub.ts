/** Gerakan jari sependek ini masih dianggap ketukan atau awal guliran. */
const SLOP = 8;

/**
 * Attachment untuk pembungkus rel di layar sentuh: nilainya berubah sejauh geseran jari.
 * Rel bawaan browser melompat ke titik yang disentuh, jadi menggulir halaman di atasnya
 * ikut mengubah angka. Tetikus dan papan ketik tetap memakai rel bawaan.
 */
export function scrub(block: HTMLElement) {
	const range = block.querySelector<HTMLInputElement>('input[type=range]')!;
	let from: { x: number; value: number } | undefined;
	let moving = false;

	function down(event: PointerEvent) {
		if (event.pointerType === 'mouse' || range.disabled) return;
		from = { x: event.clientX, value: range.valueAsNumber };
		moving = false;
	}

	function move(event: PointerEvent) {
		if (!from) return;
		if (!moving) {
			if (Math.abs(event.clientX - from.x) < SLOP) return;
			moving = true;
			from.x = event.clientX;
		}
		const span = Number(range.max) - Number(range.min);
		// Penjepitan ke min dan max dilakukan rel sendiri.
		range.valueAsNumber = from.value + ((event.clientX - from.x) / range.clientWidth) * span;
		range.dispatchEvent(new Event('input', { bubbles: true }));
	}

	const end = () => (from = undefined);

	block.addEventListener('pointerdown', down);
	block.addEventListener('pointermove', move);
	block.addEventListener('pointerup', end);
	block.addEventListener('pointercancel', end);
}
