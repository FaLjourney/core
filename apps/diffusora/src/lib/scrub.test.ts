import { beforeEach, expect, it } from 'vitest';
import { scrub } from './scrub';

// Blok dan rel palsu: cukup bagian yang dibaca scrub.
const range = Object.assign(new EventTarget(), {
	min: '-200',
	max: '200',
	clientWidth: 400,
	disabled: false,
	valueAsNumber: 0
});
let block: EventTarget;
let inputs = 0;
range.addEventListener('input', () => inputs++);

const send = (type: string, clientX: number, pointerType = 'touch') =>
	block.dispatchEvent(Object.assign(new Event(type), { clientX, pointerType }));

beforeEach(() => {
	block = Object.assign(new EventTarget(), { querySelector: () => range });
	scrub(block as unknown as HTMLElement);
	range.valueAsNumber = 10;
	inputs = 0;
});

it('jari menggeser nilai sejauh gerakannya, tidak melompat ke titik sentuh', () => {
	send('pointerdown', 300);
	send('pointermove', 310);
	send('pointermove', 350);
	expect(range.valueAsNumber).toBe(50);
	send('pointerup', 350);
	send('pointermove', 390);
	expect(range.valueAsNumber).toBe(50);
});

it('ketukan dan guliran halaman tidak mengubah nilai', () => {
	send('pointerdown', 300);
	send('pointermove', 304);
	send('pointercancel', 304);
	send('pointermove', 360);
	expect(range.valueAsNumber).toBe(10);
	expect(inputs).toBe(0);
});

it('tetikus dan rel nonaktif dibiarkan', () => {
	send('pointerdown', 300, 'mouse');
	send('pointermove', 380, 'mouse');
	range.disabled = true;
	send('pointerdown', 300);
	send('pointermove', 380);
	range.disabled = false;
	expect(range.valueAsNumber).toBe(10);
});
