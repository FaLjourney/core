import { goto } from '$app/navigation';
import type { ImportedShadow } from './import';
import { allPresets, type Preset } from './presets';
import { darkBackground, previewWarnings } from './preview';
import {
	commitHistory,
	darkInk,
	darkLayers,
	decodeState,
	defaultState,
	EDGE,
	encodeState,
	exportText,
	generateScale,
	layersMatchPreset,
	LEVEL_NAMES,
	monotonicWarnings,
	presetDisplayName,
	regenerateScale,
	resetWithUndo,
	resizeScale,
	stateFromHash,
	validateNames,
	warnings,
	type DarkInk,
	type DesignState,
	type ExportFormat,
	type Layer,
	type Mode
} from './shadow';
import type { Lang } from './text';

const STORAGE_KEY = 'diffusora-state-v1';
const SAVE_DELAY = 500;
const MAX_LAYERS = 8;

/** Desain yang sedang disunting: dokumen, pilihan, riwayat, simpanan, dan hasil ekspornya. */
export class Design {
	doc = $state(defaultState());
	/** Level skala yang sedang disunting. */
	level = $state(2);
	selectedId = $state(2);
	format = $state<ExportFormat>('css');
	notice = $state<'badLink' | 'badSave' | 'copyFailed' | ''>('');
	storageOk = $state(true);
	undoStack = $state.raw<string[]>([]);
	redoStack = $state.raw<string[]>([]);

	/** Potret terakhir yang sudah masuk riwayat; selisih darinya berarti ada edit baru. */
	#committed = JSON.stringify(this.doc);
	#lang: () => Lang;

	constructor(lang: () => Lang) {
		this.#lang = lang;
	}

	target = $derived(
		this.doc.mode === 'single' ? this.doc.single : this.doc.scale.levels[this.level]
	);
	selected = $derived(
		this.target.layers.find((layer) => layer.id === this.selectedId) ?? this.target.layers[0]
	);
	light = $derived(this.doc.light[this.doc.mode]);
	/** Versi gelap sedang tampil dan disunting: dinyalakan, dan latar pratinjaunya gelap. */
	showDark = $derived(this.doc.dark.enabled && darkBackground(this.doc.preview));
	activeCount = $derived(this.target.layers.filter((layer) => layer.active).length);
	full = $derived(this.target.layers.length >= MAX_LAYERS);

	presetModified = $derived.by(() => {
		const { mode, presetName, single, scale } = this.doc;
		const preset = allPresets.find((p) => p.name === presetName);
		if (!preset) return false;
		if (mode === 'single') return !layersMatchPreset(single.layers, preset.layers);
		const expected = generateScale(toLayers(preset, 1), scale.levels.length);
		return scale.levels.some((level, i) => !layersMatchPreset(level.layers, expected[i].layers));
	});
	presetLabel = $derived.by(() => {
		const { presetName } = this.doc;
		const lang = this.#lang();
		const english = allPresets.find((p) => p.name === presetName)?.en;
		const name = lang === 'en' && english ? english : presetName;
		return presetDisplayName(name, this.presetModified, lang);
	});

	warnings = $derived.by(() => [
		...warnings(this.target.layers, this.#lang()),
		// Garis tepi versi gelap sudah menjadi border yang disarankan peringatannya.
		...(this.showDark && this.doc.dark.edge
			? []
			: previewWarnings(this.doc.preview, this.doc.mode, this.#lang(), this.showDark)),
		...(this.doc.mode === 'scale' ? monotonicWarnings(this.doc.scale.levels, this.#lang()) : [])
	]);

	nameIssues = $derived.by(() => {
		const { mode, single, scale } = this.doc;
		return mode === 'single'
			? validateNames([], single.name, this.#lang())
			: validateNames(
					scale.levels.map((level) => level.name),
					undefined,
					this.#lang()
				);
	});
	output = $derived.by(() => {
		const { mode, scale, dark } = this.doc;
		// Deklarasi ditempel ke satu aturan, jadi isinya cukup level dan versi yang sedang tampil.
		const single =
			this.format === 'deklarasi'
				? { ...this.target, layers: this.shown(this.target.layers) }
				: this.target;
		try {
			const text = exportText(this.format, mode, single, scale.levels, this.#lang(), dark);
			return { text, error: '' };
		} catch (error) {
			return { text: '', error: error instanceof Error ? error.message : String(error) };
		}
	});
	/** Urutan lapisan terpilih di hasil ekspor, pada versi yang sedang tampil; -1 bila nonaktif. */
	exportedIndex = $derived.by(() => {
		const one = this.format === 'deklarasi' || this.doc.mode === 'single';
		const tokens = one ? [this.target] : this.doc.scale.levels;
		const exported = tokens.flatMap((token) => token.layers).filter((layer) => layer.active);
		const index = exported.indexOf(this.selected);
		if (!this.showDark || index < 0) return index;
		// Bagian gelap menyusul seluruh bagian terang; tiap token aktifnya diawali garis tepi.
		const before = this.format === 'deklarasi' ? 0 : exported.length;
		const edged = tokens
			.slice(0, tokens.indexOf(this.target) + 1)
			.filter((token) => this.shown(token.layers)[0] === EDGE);
		return before + edged.length + index;
	});
	/** Alasan ekspor ditahan; kosong berarti boleh disalin dan diunduh. Deklarasi tidak memakai nama. */
	blocked = $derived((this.format !== 'deklarasi' && this.nameIssues[0]) || this.output.error);

	get hash() {
		return `#d=${encodeState(this.doc)}`;
	}

	// --- Membuka dan menyimpan ---

	/** Tautan sah menang atas simpanan lokal; keduanya tidak pernah dicampur. */
	open() {
		if (this.openLink()) return;
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (!saved) return;
			const state = decodeState(saved);
			if (state) return this.#show(state);
			localStorage.removeItem(STORAGE_KEY);
			this.notice ||= 'badSave';
		} catch {
			this.storageOk = false;
		}
	}

	/** Buka desain dari alamat. Simpanan penerima baru ditimpa setelah ia mengubah sesuatu. */
	openLink(): boolean {
		if (!/^#d=./.test(location.hash)) return false;
		const state = stateFromHash(location.hash);
		if (!state) {
			this.notice = 'badLink';
			return false;
		}
		if (location.hash === this.hash) return true;
		this.notice = '';
		this.#show(state);
		this.#lightBackground = 'terang';
		this.undoStack = [];
		this.redoStack = [];
		return true;
	}

	/** Dipanggil dari $effect: rangkaian edit cepat jadi satu langkah riwayat. */
	autosave() {
		if (JSON.stringify(this.doc) === this.#committed) return;
		const timer = setTimeout(() => this.#commit(), SAVE_DELAY);
		return () => clearTimeout(timer);
	}

	#commit() {
		const current = JSON.stringify(this.doc);
		if (current === this.#committed) return;
		const history = commitHistory(this.undoStack, this.#committed, current);
		this.undoStack = history.undoStack;
		this.redoStack = history.redoStack;
		this.#committed = history.lastCommitted;
		this.#save();
	}

	#save() {
		try {
			localStorage.setItem(STORAGE_KEY, encodeState(this.doc));
		} catch {
			this.storageOk = false;
		}
		this.#setUrl(this.hash);
	}

	/** Ubah alamat halaman ini tanpa navigasi dan tanpa menambah riwayat browser. */
	#setUrl(url: string) {
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- selalu halaman ini sendiri
		void goto(url, { shallow: true, replace: true });
	}

	/** Tampilkan dokumen lain apa adanya, tanpa mencatatnya sebagai edit. */
	#show(doc: DesignState) {
		this.doc = doc;
		this.level = Math.min(this.level, doc.scale.levels.length - 1);
		this.#selectLast();
		this.#committed = JSON.stringify(doc);
	}

	// --- Riwayat ---

	undo() {
		this.#commit();
		const previous = this.undoStack.at(-1);
		if (!previous) return;
		this.undoStack = this.undoStack.slice(0, -1);
		this.redoStack = [...this.redoStack, this.#committed];
		this.#restore(previous);
	}

	redo() {
		this.#commit();
		const next = this.redoStack.at(-1);
		if (!next) return;
		this.redoStack = this.redoStack.slice(0, -1);
		this.undoStack = [...this.undoStack, this.#committed];
		this.#restore(next);
	}

	/** Lapisan yang sedang disunting tetap terpilih selama masih ada di potretnya. */
	#restore(snapshot: string) {
		const id = this.selectedId;
		this.#show(JSON.parse(snapshot));
		if (this.target.layers.some((layer) => layer.id === id)) this.selectedId = id;
		this.#save();
	}

	/** Kembali ke awal dan hapus simpanan serta hash; masih bisa diurungkan. */
	reset() {
		this.#commit();
		const { doc, undoStack } = resetWithUndo(this.doc, this.undoStack);
		this.level = 2;
		this.#show(doc);
		this.undoStack = undoStack;
		this.redoStack = [];
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			this.storageOk = false;
		}
		this.#setUrl(location.pathname + location.search);
	}

	// --- Mode, level, dan preset ---

	setMode(mode: Mode) {
		this.doc.mode = mode;
		this.#selectLast();
	}

	selectLevel(index: number) {
		this.level = index;
		this.#selectLast();
	}

	setLevelCount(count: number) {
		this.doc.scale.levels = resizeScale(this.doc.scale.levels, count, this.doc.single.layers);
		this.level = Math.min(this.level, this.doc.scale.levels.length - 1);
	}

	/** Preset hanya mengubah mode yang aktif; di mode skala semua level dihasilkan darinya. */
	applyPreset(preset: Preset) {
		const layers = toLayers(preset, this.#nextId());
		if (this.doc.mode === 'single') this.doc.single.layers = layers;
		else this.doc.scale.levels = regenerateScale(this.doc.scale.levels, layers);
		this.#selectLast();
		this.doc.presetName = preset.name;
	}

	regenerate() {
		this.doc.scale.levels = regenerateScale(this.doc.scale.levels, this.doc.single.layers);
		this.#selectLast();
	}

	/** Satu bayangan mengganti token yang sedang disunting, beberapa mengganti seluruh skala. */
	importShadows(shadows: ImportedShadow[]) {
		this.#commit();
		const id = this.#nextId();
		if (shadows.length === 1) {
			this.target.layers = toLayers(shadows[0], id);
			if (this.doc.mode === 'single' && shadows[0].name) this.target.name = shadows[0].name;
		} else {
			const spare = LEVEL_NAMES.filter((name) => shadows.every((shadow) => shadow.name !== name));
			this.doc.scale.levels = shadows.map((shadow, i) => ({
				name: shadow.name || spare.shift()!,
				layers: toLayers(shadow, id + i * MAX_LAYERS)
			}));
			this.level = Math.min(this.level, shadows.length - 1);
			this.doc.mode = 'scale';
		}
		this.doc.presetName = 'CSS';
		this.#selectLast();
		this.#commit();
	}

	// --- Versi gelap ---

	/** Latar tujuan saat versi gelap dimatikan; kosong bila sebelumnya memang sudah gelap. */
	#lightBackground = 'terang';

	/** Menyalakannya sekaligus memindahkan pratinjau ke latar gelap; mematikannya mengembalikannya. */
	setDark(on: boolean) {
		const { dark, preview } = this.doc;
		dark.enabled = on;
		if (on) {
			this.#lightBackground = darkBackground(preview) ? '' : preview.background;
			if (this.#lightBackground) preview.background = 'gelap';
		} else if (this.#lightBackground && preview.background === 'gelap')
			preview.background = this.#lightBackground;
	}

	/** Warna dan opacity satu lapisan pada versi yang sedang tampil. */
	inkOf(layer: Pick<Layer, 'color' | 'opacity' | 'dark'>): DarkInk {
		return this.showDark ? darkInk(layer) : { color: layer.color, opacity: layer.opacity };
	}

	get ink(): DarkInk {
		return this.inkOf(this.selected);
	}

	setInk(change: Partial<DarkInk>) {
		if (this.showDark) this.selected.dark = { ...this.selected.dark, ...change };
		else Object.assign(this.selected, change);
	}

	/** Lapisan sebagaimana tampil di pratinjau untuk versi yang sedang tampil. */
	shown(layers: Layer[]): Layer[] {
		return this.showDark ? darkLayers(layers, this.doc.dark.edge) : layers;
	}

	// --- Lapisan ---

	#selectLast() {
		this.selectedId = this.target.layers.at(-1)!.id;
	}

	#nextId() {
		const tokens = [this.doc.single, ...this.doc.scale.levels];
		return Math.max(...tokens.flatMap((token) => token.layers.map((layer) => layer.id))) + 1;
	}

	addLayer() {
		if (this.full) return;
		const id = this.#nextId();
		this.target.layers.push({
			id,
			x: 0,
			y: 8,
			blur: 24,
			spread: -4,
			color: '#1e1b4b',
			opacity: 16,
			inset: false,
			active: true,
			locked: false
		});
		this.selectedId = id;
	}

	duplicateLayer(index: number) {
		if (this.full) return;
		const id = this.#nextId();
		this.target.layers.splice(index + 1, 0, { ...this.target.layers[index], id });
		this.selectedId = id;
	}

	moveLayer(index: number, step: -1 | 1) {
		const { layers } = this.target;
		if (!layers[index + step]) return;
		[layers[index], layers[index + step]] = [layers[index + step], layers[index]];
	}

	removeLayer(index: number) {
		const { layers } = this.target;
		if (layers.length <= 1) return;
		const [removed] = layers.splice(index, 1);
		if (removed.id === this.selectedId) this.#selectLast();
	}

	/** Geser lapisan yang tidak terkunci mengikuti sudut dan jarak; lapisan bawah lebih jauh. */
	applyLight() {
		const radians = ((this.light.angle - 90) * Math.PI) / 180;
		this.target.layers.forEach((layer, i) => {
			if (layer.locked) return;
			const distance = this.light.distance * (0.4 + i * 0.6);
			layer.x = Math.round(Math.cos(radians) * distance);
			layer.y = Math.round(Math.sin(radians) * distance);
		});
	}
}

function toLayers(preset: Pick<Preset, 'layers'>, firstId: number): Layer[] {
	return preset.layers.map((layer, i) => ({
		...layer,
		id: firstId + i,
		active: true,
		locked: false
	}));
}
