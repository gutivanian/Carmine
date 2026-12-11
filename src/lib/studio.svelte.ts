// App state: the palette being edited (light + dark sets), undo/redo, saved library and view prefs.

import { decodeState, encodeState } from '../../shared/codec.ts';
import { colorName, cssOklch, isHex, normalizeHex } from '../../shared/color.ts';
import {
  buildPalette,
  convertRole,
  DEFAULT_STATUS,
  fixText,
  ownsRole,
  pairFromFive,
  runChecks,
  SCHEME_FLAGS,
  schemeOf,
  shuffle,
  FIVE,
  HARMONIES,
  STATUS_KEYS,
  TOKEN_KEYS,
  type Five,
  type FiveKey,
  type Flags,
  type Harmony,
  type HarmonyChoice,
  type PaletteInput,
  type RoleKey,
  type Scheme,
  type SchemeName,
  type Status,
  type Tokens,
} from '../../shared/palette.ts';
import type { DataPalette } from '../../shared/dataviz.ts';
import { PRESETS, type Preset } from '../../shared/presets.ts';
import type { Style } from '../../shared/styles.ts';
import {
  DEFAULT_MOTION,
  MOTION_PRESETS,
  motionPresetOf,
  motionToStyle,
  sanitizeMotion,
  shuffleMotion,
  type MotionInput,
} from '../../shared/motion.ts';
import {
  applyPairing,
  DEFAULT_TYPE,
  PAIRINGS,
  pairingOf,
  sanitizeType,
  shuffleType,
  typeToStyle,
  type FontRole,
  type TypeInput,
} from '../../shared/type.ts';
import {
  DEFAULT_SHAPE,
  sanitizeShape,
  SHAPE_PRESETS,
  shapePresetOf,
  shapeToStyle,
  shuffleShape,
  type ShapeInput,
} from '../../shared/shape.ts';

export const TEMPLATES = [
  { id: 'product', label: 'Product landing', group: 'Marketing' },
  { id: 'studio', label: 'Design studio', group: 'Marketing' },
  { id: 'event', label: 'Conference', group: 'Marketing' },
  { id: 'restaurant', label: 'Restaurant', group: 'Marketing' },
  { id: 'shop', label: 'Shop', group: 'Commerce' },
  { id: 'magazine', label: 'Magazine', group: 'Content' },
  { id: 'docs', label: 'Developer docs', group: 'Content' },
  { id: 'portfolio', label: 'Portfolio', group: 'Content' },
  { id: 'app', label: 'Admin dashboard', group: 'Apps' },
  { id: 'banking', label: 'Banking app', group: 'Apps' },
  { id: 'slides', label: 'Presentation deck', group: 'Slides, BI & documents' },
  { id: 'bi', label: 'BI dashboard', group: 'Slides, BI & documents' },
  { id: 'report', label: 'Report document', group: 'Slides, BI & documents' },
  { id: 'components', label: 'Component sheet', group: 'Design system' },
] as const;
export type Template = (typeof TEMPLATES)[number]['id'];

export const DEVICES = [
  { id: 'fit', label: 'Fit to window', width: null },
  { id: 'desktop', label: 'Desktop', width: 1440 },
  { id: 'laptop', label: 'Laptop', width: 1280 },
  { id: 'tablet-l', label: 'Tablet landscape', width: 1024 },
  { id: 'tablet', label: 'Tablet portrait', width: 768 },
  { id: 'phone-l', label: 'Large phone', width: 430 },
  { id: 'phone', label: 'Phone', width: 390 },
  { id: 'phone-s', label: 'Small phone', width: 360 },
] as const;
export type Device = (typeof DEVICES)[number]['id'];

export const VISIONS = [
  { id: 'none', label: 'Typical vision' },
  { id: 'protan', label: 'Protanopia (no red cones)' },
  { id: 'deutan', label: 'Deuteranopia (no green cones)' },
  { id: 'tritan', label: 'Tritanopia (no blue cones)' },
  { id: 'achroma', label: 'Greyscale' },
] as const;
export type Vision = (typeof VISIONS)[number]['id'];

/** Share of the visible preview painted by each colour family. */
export type Coverage = { neutral: number; primary: number; secondary: number; accent: number; status: number };

export type SavedPalette = PaletteInput & { id: string; name: string; createdAt: string; type?: TypeInput; shape?: ShapeInput; motion?: MotionInput };

/** Styles for a look other than the current one (the pinned side of Compare). */
export type Look = { light: string; dark: string; type: string; shape: string; motion: string; fonts: TypeInput };

export type Snapshot = PaletteInput & {
  harmonyChoice: HarmonyChoice;
  darkPinned: Partial<Record<FiveKey, boolean>>;
  type: TypeInput;
  shape: ShapeInput;
  motion: MotionInput;
};

const HISTORY_LIMIT = 100;
const SAVED_KEY = 'carmine:saved';
const SAVED_LIMIT = 100;

/** Loose shape check so a hand-edited or outdated localStorage entry can't crash the app. */
function isSavedPalette(v: unknown): v is SavedPalette {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  const hexes = (o: unknown, keys: readonly string[]) =>
    !!o && typeof o === 'object' && keys.every((k) => typeof (o as Record<string, unknown>)[k] === 'string' && isHex((o as Record<string, string>)[k]));
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    !!s.flags &&
    typeof s.flags === 'object' &&
    (HARMONIES as readonly unknown[]).includes(s.harmony) &&
    typeof s.tint === 'number' &&
    hexes(s.light, FIVE) &&
    hexes(s.dark, FIVE) &&
    hexes(s.status, STATUS_KEYS)
  );
}

function writePref(key: string, value: string) {
  try {
    localStorage.setItem(`carmine:${key}`, value);
  } catch {
    /* private mode — preference just won't persist */
  }
}

function readPref(key: string): string | null {
  try {
    return localStorage.getItem(`carmine:${key}`);
  } catch {
    return null;
  }
}

export function tokensToStyle(tokens: Tokens, data: DataPalette): string {
  return [
    ...TOKEN_KEYS.map((k) => `--c-${k}: ${cssOklch(tokens[k])}`),
    ...data.categorical.map((h, i) => `--c-cat-${i + 1}: ${h}`),
    ...data.sequential.map((h, i) => `--c-seq-${i + 1}: ${h}`),
    ...data.diverging.map((h, i) => `--c-div-${i + 1}: ${h}`),
  ].join('; ');
}

const isStatus = (r: RoleKey): r is keyof Status => (STATUS_KEYS as readonly string[]).includes(r);

class Studio {
  flags = $state<Flags>({ ...SCHEME_FLAGS.trio });
  light = $state<Five>(pairFromFive(PRESETS[0].roles).light);
  dark = $state<Five>(pairFromFive(PRESETS[0].roles).dark);
  status = $state<Status>({ ...DEFAULT_STATUS });
  harmonyChoice = $state<HarmonyChoice>('auto');
  harmony = $state<Harmony>('analogous');
  tint = $state(0.006);
  /** Dark roles the user edited directly; light-mode edits no longer overwrite them. */
  darkPinned = $state<Partial<Record<FiveKey, boolean>>>({});
  locks = $state<Partial<Record<FiveKey, boolean>>>({});
  /** Families, scale, weight, tracking and leading for the preview and exports. */
  type = $state<TypeInput>({ ...DEFAULT_TYPE });
  /** When locked, Mix leaves the type alone. */
  typeLocked = $state(false);
  /** Radius, pills, density, elevation and borders for the preview and exports. */
  shape = $state<ShapeInput>({ ...DEFAULT_SHAPE });
  shapeLocked = $state(false);
  /** Durations and easing for the preview and exports. */
  motion = $state<MotionInput>({ ...DEFAULT_MOTION });
  motionLocked = $state(false);
  /** A pinned look shown beside the current one; null when not comparing. */
  compare = $state<Snapshot | null>(null);

  /** The scheme being edited (and shown, unless split is on). */
  scheme = $state<Scheme>('light');
  /** Light and dark side by side with a draggable wipe. */
  split = $state(false);
  vision = $state<Vision>('none');
  template = $state<Template>('product');
  device = $state<Device>('fit');
  /** Role whose uses are traced on the page while its chip is hovered or focused. */
  spotlight = $state<RoleKey | null>(null);
  coverage = $state<Coverage | null>(null);
  /** Whether the pigment desk is expanded; collapsed it shrinks to a slim strip. */
  deskOpen = $state(true);
  /** The chip whose OKLCH editor is open. */
  activeChip = $state<RoleKey | null>('primary');

  saved = $state<SavedPalette[]>([]);
  savedLoaded = $state(false);

  #past = $state<Snapshot[]>([]);
  #future = $state<Snapshot[]>([]);
  #pending: Snapshot | null = null;

  input = $derived<PaletteInput>({
    flags: this.flags,
    light: this.light,
    dark: this.dark,
    status: this.status,
    harmony: this.harmony,
    tint: this.tint,
  });
  palette = $derived(buildPalette(this.input));
  roles = $derived(this.palette.roles[this.scheme]);
  tokens = $derived(this.scheme === 'dark' ? this.palette.dark : this.palette.light);
  checks = $derived(runChecks(this.tokens));
  failing = $derived(this.checks.filter((c) => !c.pass).length);
  schemeName = $derived<SchemeName | null>(schemeOf(this.flags));
  lightStyle = $derived(tokensToStyle(this.palette.light, this.palette.data.light));
  darkStyle = $derived(tokensToStyle(this.palette.dark, this.palette.data.dark));
  data = $derived(this.palette.data[this.scheme]);
  previewStyle = $derived(this.scheme === 'dark' ? this.darkStyle : this.lightStyle);
  typeStyle = $derived(typeToStyle(this.type));
  pairing = $derived(pairingOf(this.type));
  shapeStyle = $derived(shapeToStyle(this.shape));
  shapePreset = $derived(shapePresetOf(this.shape));
  motionStyle = $derived(motionToStyle(this.motion));
  motionPreset = $derived(motionPresetOf(this.motion));
  /** Everything the preview needs to draw the pinned look. */
  compareLook = $derived.by((): Look | null => {
    const c = this.compare;
    if (!c) return null;
    const p = buildPalette({ flags: c.flags, light: c.light, dark: c.dark, status: c.status, harmony: c.harmony, tint: c.tint });
    return {
      light: tokensToStyle(p.light, p.data.light),
      dark: tokensToStyle(p.dark, p.data.dark),
      type: typeToStyle(c.type),
      shape: shapeToStyle(c.shape),
      motion: motionToStyle(c.motion),
      fonts: c.type,
    };
  });
  hash = $derived(
    encodeState(this.input, { view: this.split ? 'split' : this.scheme, template: this.template, type: this.type, shape: this.shape, motion: this.motion }),
  );
  /** Pigments Mix is allowed to change: owned by the current set and not locked. */
  mixable = $derived(FIVE.filter((k) => ownsRole(this.flags, k) && !this.locks[k]));
  lockedCount = $derived(FIVE.filter((k) => ownsRole(this.flags, k) && this.locks[k]).length);
  /** Whether Mix has anything to change: an unlocked pigment or unlocked type. */
  canMix = $derived(this.mixable.length > 0 || !this.typeLocked || !this.shapeLocked || !this.motionLocked);
  canUndo = $derived(this.#past.length > 0);
  canRedo = $derived(this.#future.length > 0);

  constructor() {
    if (typeof window === 'undefined') return;
    this.deskOpen = readPref('desk') !== 'closed';
    const device = readPref('device');
    if (DEVICES.some((d) => d.id === device)) this.device = device as Device;
    const url = decodeState(location.hash);
    const tpl = url.template ?? readPref('template');
    if (TEMPLATES.some((t) => t.id === tpl)) this.template = tpl as Template;
    const stored = readPref('scheme');
    this.scheme =
      stored === 'dark' || stored === 'light' ? stored : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    this.#applyUrl(url);
    // A share link pasted into a tab that already has Carmine open only changes the hash.
    // (Our own history.replaceState never fires hashchange, so this is always an outside change.)
    window.addEventListener('hashchange', () => {
      const next = decodeState(location.hash);
      if (Object.keys(next).length) this.commit(() => this.#applyUrl(next));
      else history.replaceState(null, '', `${location.pathname}#${this.hash}`); // not ours — put the state back
    });
  }

  #applyUrl(url: ReturnType<typeof decodeState>) {
    if (url.light && url.dark) {
      this.light = url.light;
      this.dark = url.dark;
      this.darkPinned = {};
    }
    // A link carries the whole look: one without type settings means the default type.
    if (url.type) this.type = url.type;
    else if (url.light && url.dark) this.type = { ...DEFAULT_TYPE };
    if (url.shape) this.shape = url.shape;
    else if (url.light && url.dark) this.shape = { ...DEFAULT_SHAPE };
    if (url.motion) this.motion = url.motion;
    else if (url.light && url.dark) this.motion = { ...DEFAULT_MOTION };
    if (url.flags) this.flags = url.flags;
    if (url.status) this.status = url.status;
    if (url.harmony) this.harmony = url.harmony;
    if (url.tint !== undefined) this.tint = url.tint;
    if (url.template && TEMPLATES.some((t) => t.id === url.template)) this.template = url.template as Template;
    if (url.view) {
      this.split = url.view === 'split';
      if (url.view !== 'split') this.scheme = url.view;
    }
    document.documentElement.dataset.ui = this.scheme;
  }

  owns(role: RoleKey) {
    return ownsRole(this.flags, role);
  }

  // ---------- history ----------

  #snapshot(): Snapshot {
    return {
      flags: { ...this.flags },
      light: { ...this.light },
      dark: { ...this.dark },
      status: { ...this.status },
      harmony: this.harmony,
      tint: this.tint,
      harmonyChoice: this.harmonyChoice,
      darkPinned: { ...this.darkPinned },
      type: { ...this.type },
      shape: { ...this.shape },
      motion: { ...this.motion },
    };
  }

  #restore(s: Snapshot) {
    this.flags = { ...s.flags };
    this.light = { ...s.light };
    this.dark = { ...s.dark };
    this.status = { ...s.status };
    this.harmony = s.harmony;
    this.tint = s.tint;
    this.harmonyChoice = s.harmonyChoice;
    this.darkPinned = { ...s.darkPinned };
    this.type = { ...s.type };
    this.shape = { ...s.shape };
    this.motion = { ...s.motion };
  }

  #push(s: Snapshot) {
    this.#past = [...this.#past.slice(-HISTORY_LIMIT + 1), s];
    this.#future = [];
  }

  /** Record the current state, then apply a change as one undoable step. */
  commit(change: () => void) {
    this.#push(this.#snapshot());
    change();
  }

  /** For continuous edits (colour picker drags, sliders): one history step per gesture. */
  beginEdit() {
    this.#pending ??= this.#snapshot();
  }

  endEdit() {
    // Opening a picker and closing it without a change shouldn't create an empty undo step.
    if (this.#pending && JSON.stringify(this.#pending) !== JSON.stringify(this.#snapshot())) {
      this.#push(this.#pending);
    }
    this.#pending = null;
  }

  undo() {
    const prev = this.#past.at(-1);
    if (!prev) return;
    this.#future = [this.#snapshot(), ...this.#future];
    this.#past = this.#past.slice(0, -1);
    this.#restore(prev);
  }

  redo() {
    const next = this.#future[0];
    if (!next) return;
    this.#past = [...this.#past, this.#snapshot()];
    this.#future = this.#future.slice(1);
    this.#restore(next);
  }

  // ---------- edits ----------

  /** Set a role for the scheme being viewed. Light edits carry over to dark unless dark was edited by hand. */
  setRole(role: RoleKey, value: string) {
    const hex = normalizeHex(value);
    if (isStatus(role)) {
      this.status[role] = hex;
      return;
    }
    if (this.scheme === 'dark') {
      this.dark[role] = hex;
      this.darkPinned[role] = true;
      return;
    }
    this.light[role] = hex;
    if (!this.darkPinned[role]) {
      this.dark[role] = convertRole(role, hex, 'dark', this.light.background);
      if (role === 'background' && !this.darkPinned.text) {
        this.dark.text = convertRole('text', this.light.text, 'dark', hex);
      }
    }
  }

  /** Before handing a derived role to the user, copy its current value in so nothing jumps. */
  #adopt(roles: readonly FiveKey[]) {
    for (const r of roles) {
      if (this.owns(r)) continue;
      this.light[r] = this.palette.roles.light[r];
      this.dark[r] = this.palette.roles.dark[r];
    }
  }

  setScheme(name: SchemeName) {
    if (name === this.schemeName) return;
    this.commit(() => {
      const next = SCHEME_FLAGS[name];
      this.#adopt(['text', 'background', 'secondary', 'accent'].filter((r) => ownsRole(next, r as FiveKey)) as FiveKey[]);
      this.flags = { ...next };
    });
  }

  toggleRole(role: 'secondary' | 'accent') {
    this.commit(() => {
      if (!this.flags[role]) this.#adopt([role]);
      this.flags = { ...this.flags, [role]: !this.flags[role] };
    });
  }

  toggleLock(role: FiveKey) {
    this.locks[role] = !this.locks[role];
  }

  setHarmony(choice: HarmonyChoice) {
    this.commit(() => {
      this.harmonyChoice = choice;
      if (choice !== 'auto') this.harmony = choice;
    });
  }

  setTint(tint: number) {
    this.tint = tint;
  }

  shuffle() {
    if (!this.canMix) return;
    this.commit(() => {
      if (!this.typeLocked) this.type = shuffleType(this.type);
      if (!this.shapeLocked) this.shape = shuffleShape(this.shape);
      if (!this.motionLocked) this.motion = shuffleMotion(this.motion);
      if (this.mixable.length === 0) return;
      const next = shuffle({
        light: this.light,
        dark: this.dark,
        tint: this.tint,
        locks: this.locks,
        harmonyChoice: this.harmonyChoice,
      });
      this.light = next.light;
      this.dark = next.dark;
      this.harmony = next.harmony;
      for (const k of Object.keys(this.darkPinned) as FiveKey[]) if (!this.locks[k]) delete this.darkPinned[k];
    });
  }

  applyPreset(p: Preset | SavedPalette) {
    this.commit(() => {
      if ('flags' in p) {
        this.flags = { ...p.flags };
        this.light = { ...p.light };
        this.dark = { ...p.dark };
        this.status = { ...p.status };
        this.harmony = p.harmony;
        this.tint = p.tint;
        if (p.type) this.type = sanitizeType(p.type) ?? this.type;
        if (p.shape) this.shape = sanitizeShape(p.shape) ?? this.shape;
        if (p.motion) this.motion = sanitizeMotion(p.motion) ?? this.motion;
      } else {
        const pair = pairFromFive(p.roles);
        this.light = pair.light;
        this.dark = pair.dark;
        // A starter sets all five roles, so make sure all five are in play.
        this.flags = { ...this.flags, single: false, secondary: true, accent: true };
      }
      this.darkPinned = {};
    });
  }

  /** Five pigments from outside (an image), as one undoable step; dark follows from light. */
  applyFive(five: Five, name = 'Image') {
    this.applyPreset({ id: 'import', name, roles: { ...five, ...DEFAULT_STATUS } });
  }

  /** Colours and fonts read from a website, as one undoable step. Fonts not in the catalogue are left alone. */
  applySite(five: Five, fonts: Partial<Record<FontRole, string | null>>) {
    this.commit(() => {
      const pair = pairFromFive(five);
      this.light = pair.light;
      this.dark = pair.dark;
      this.flags = { ...this.flags, single: false, secondary: true, accent: true };
      this.darkPinned = {};
      const next = { ...this.type };
      for (const role of ['display', 'body', 'mono'] as const) if (fonts[role]) next[role] = fonts[role]!;
      // One family for the whole site: it sets the headings too.
      if (fonts.body && !fonts.display) next.display = fonts.body;
      this.type = next;
    });
  }

  /** A whole look: palette, type pairing and shape in one undoable step. */
  applyStyle(s: Style) {
    this.commit(() => {
      const pair = pairFromFive(s.roles);
      this.light = pair.light;
      this.dark = pair.dark;
      this.flags = { ...this.flags, single: false, secondary: true, accent: true };
      this.status = { ...DEFAULT_STATUS };
      this.darkPinned = {};
      this.type = applyPairing({ ...DEFAULT_TYPE }, s.pairing);
      this.shape = { ...s.shape };
      this.motion = { ...s.motion };
    });
  }

  fixTextContrast() {
    this.commit(() => {
      this.#adopt(['text', 'background']);
      if (this.flags.single) this.flags = { ...SCHEME_FLAGS.trio };
      const set = this.scheme === 'dark' ? this.dark : this.light;
      set.text = fixText(set.text, this.palette.roles[this.scheme].background);
      if (this.scheme === 'dark') this.darkPinned.text = true;
    });
  }

  // ---------- type ----------

  /** For sliders: call between beginEdit / endEdit so a drag is one undo step. */
  setType(patch: Partial<TypeInput>) {
    this.type = { ...this.type, ...patch };
  }

  setFont(role: FontRole, id: string) {
    this.commit(() => (this.type = { ...this.type, [role]: id }));
  }

  setPairing(id: string) {
    const p = PAIRINGS.find((x) => x.id === id);
    if (p) this.commit(() => (this.type = applyPairing(this.type, p)));
  }

  setRatio(ratio: number) {
    this.commit(() => (this.type = { ...this.type, ratio }));
  }

  resetType() {
    this.commit(() => (this.type = { ...DEFAULT_TYPE }));
  }

  // ---------- shape ----------

  /** For sliders: call between beginEdit / endEdit so a drag is one undo step. */
  setShape(patch: Partial<ShapeInput>) {
    this.shape = { ...this.shape, ...patch };
  }

  commitShape(patch: Partial<ShapeInput>) {
    this.commit(() => (this.shape = { ...this.shape, ...patch }));
  }

  setShapePreset(id: string) {
    const p = SHAPE_PRESETS.find((x) => x.id === id);
    if (p) this.commit(() => (this.shape = { ...p.shape }));
  }

  // ---------- motion ----------

  /** For sliders: call between beginEdit / endEdit so a drag is one undo step. */
  setMotion(patch: Partial<MotionInput>) {
    this.motion = { ...this.motion, ...patch };
  }

  commitMotion(patch: Partial<MotionInput>) {
    this.commit(() => (this.motion = { ...this.motion, ...patch }));
  }

  setMotionPreset(id: string) {
    const p = MOTION_PRESETS.find((x) => x.id === id);
    if (p) this.commit(() => (this.motion = { ...p.motion }));
  }

  // ---------- compare ----------

  /** Pin the current look as A; edits after this are B. */
  pinCompare() {
    this.compare = this.#snapshot();
    this.split = false;
  }

  /** Put the pinned look back as the current one (undoable); the current one becomes the pin. */
  swapCompare() {
    const pinned = this.compare;
    if (!pinned) return;
    const current = this.#snapshot();
    this.commit(() => this.#restore(pinned));
    this.compare = current;
  }

  endCompare() {
    this.compare = null;
  }

  // ---------- prefs ----------

  /** Show one scheme full-page (and edit it). */
  setView(scheme: Scheme) {
    this.split = false;
    this.setEditing(scheme);
  }

  /** Which set the chips edit; in split view the wipe shows both. */
  setEditing(scheme: Scheme) {
    this.scheme = scheme;
    document.documentElement.dataset.ui = scheme;
    writePref('scheme', scheme);
  }

  setDesk(open: boolean) {
    this.deskOpen = open;
    writePref('desk', open ? 'open' : 'closed');
  }

  /** Expand the desk with one chip's editor showing. */
  editChip(role: RoleKey) {
    this.activeChip = role;
    this.setDesk(true);
  }

  setDevice(d: Device) {
    this.device = d;
    writePref('device', d);
  }

  setTemplate(t: Template) {
    this.template = t;
    writePref('template', t);
  }

  // ---------- saved library (this browser's localStorage) ----------

  loadSaved() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
      this.saved = Array.isArray(raw) ? raw.filter(isSavedPalette) : [];
    } catch {
      this.saved = [];
    }
    this.savedLoaded = true;
  }

  #persist(list: SavedPalette[]) {
    // Throws when storage is full or blocked; callers turn that into a message.
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    this.saved = list;
  }

  save(name?: string): SavedPalette {
    if (this.saved.length >= SAVED_LIMIT) {
      throw new Error(`You can keep up to ${SAVED_LIMIT} palettes. Remove one to save another.`);
    }
    const entry: SavedPalette = {
      ...$state.snapshot(this.input),
      type: $state.snapshot(this.type),
      shape: $state.snapshot(this.shape),
      motion: $state.snapshot(this.motion),
      id: crypto.randomUUID(),
      name: name?.trim().slice(0, 60) || colorName(this.light.primary),
      createdAt: new Date().toISOString(),
    };
    try {
      this.#persist([entry, ...this.saved]);
    } catch {
      throw new Error('Couldn’t save — this browser is blocking or out of local storage.');
    }
    return entry;
  }

  /** Removes a saved palette; returns an undo function that puts it back where it was. */
  removeSaved(id: string, onError: (msg: string) => void): () => void {
    const index = this.saved.findIndex((s) => s.id === id);
    if (index < 0) return () => {};
    const entry = this.saved[index];
    try {
      this.#persist(this.saved.filter((s) => s.id !== id));
    } catch {
      onError('Couldn’t remove that palette — local storage is blocked.');
      return () => {};
    }
    return () => {
      const next = [...this.saved];
      next.splice(Math.min(index, next.length), 0, entry);
      try {
        this.#persist(next);
      } catch {
        onError('Couldn’t restore that palette — local storage is blocked.');
      }
    };
  }
}

export const studio = new Studio();
