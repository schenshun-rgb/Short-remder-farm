// Higgsfield style presets — per-video look switches (TRIAL 2026-12-01).
// A style is DATA ONLY: light overrides (merged over the shot's LIGHTS entry
// in applyLight) + post fx (grain, halftone, ink radius, character outline,
// head scale). No new renderer, no AI generation — everything runs through
// the existing grade shader + toon materials + canvas painters.
// 'ricksclips' is the identity: current look, byte-identical output.
// Style is PER-VIDEO: story.js exports `STYLE = '<name>'`; main.js reads it
// once at load. (Card draw-caching keys don't include the style, so a
// mid-video style change would not redraw cards — don't do that.)
//
// fx fields:
//   grain    0..0.1  animated film grain added in the grade pass (0.05 = visible, 0.1 = heavy)
//   halftone 0..1    dot-screen strength; htSize = dot cell in px (3.5 fine, 6 coarse)
//   htMono   0/1     1 = full B&W dots (newspaper/manga), 0 = colour dots multiply (Saturday Hero)
//   inkPx    number  world-ink radius in px (current default 2.5; Thick Line 4.5)
//   outline  number  character Pen outline width (current default 12)
//   headScale number  head radius multiplier (Super Deformed chibi 1.35)
export const STYLES = {
  ricksclips: { note: 'Current look (identity).', light: {}, fx: {} },

  // --- APPLY: grade / palette / texture only ---
  'retro-anime': {
    note: '80s anime: warm sunset grade, boosted saturation, film grain.',
    light: { sat: 1.25, contrast: 1.12, warm: '#ffd9a0', cool: '#cfe0ff', vig: 0.28, skyTop: '#5a70c0', skyHor: '#ffb27e' },
    fx: { grain: 0.05 },
  },
  'soviet-toon': {
    note: 'Soyuzmultfilm: muted desaturated gouache, green-yellow-brown split-tone, grain.',
    light: { sat: 0.72, contrast: 1.0, warm: '#d8cfa0', cool: '#a8b89a', lift: '#060604', vig: 0.24 },
    fx: { grain: 0.06 },
  },
  'atomic-age': {
    note: '1950s mid-century modern: teal shadows / orange highlights, clean, no grain.',
    light: { sat: 1.15, contrast: 1.1, warm: '#ffb080', cool: '#7fd4d4', vig: 0.18 },
    fx: {},
  },
  'pastel-indie': {
    note: 'Soft indie film: low contrast, lifted blacks, pastel desaturation, grain.',
    light: { sat: 0.8, contrast: 0.95, lift: '#0c0c10', vig: 0.15 },
    fx: { grain: 0.05 },
  },
  'city-pop': {
    note: '80s Japanese city pop: sunset pink/orange, neon-violet shadows, grain.',
    light: { sat: 1.3, contrast: 1.1, warm: '#ffb8c8', cool: '#b8a0ff', vig: 0.3, skyTop: '#8a6aa8', skyHor: '#ffab8a' },
    fx: { grain: 0.04 },
  },
  'rainbow-toon': {
    note: 'Pastel candy fantasy: bright, low contrast, pink/blue split-tone.',
    light: { sat: 1.1, contrast: 0.95, warm: '#ffe8f0', cool: '#d8f0ff', gain: '#fff8f8', vig: 0.1 },
    fx: {},
  },
  'vintage-storybook': {
    note: 'Watercolour storybook: warm paper tone, soft contrast, heavy grain + vignette.',
    light: { sat: 0.85, contrast: 0.98, warm: '#f0dcb0', cool: '#cfc0a8', vig: 0.35 },
    fx: { grain: 0.07 },
  },
  'slacker-toon': {
    note: '90s MTV deadpan: muted desaturated suburban palette, light grain.',
    light: { sat: 0.7, contrast: 1.0, warm: '#d8d0c0', cool: '#c8ccd4', vig: 0.2 },
    fx: { grain: 0.03 },
  },
  'flat-shapes': {
    note: 'Minimal vector: thin ink, thin outlines, clean. CONFLICTS with the §4.3 no-flat-surface rule — use only as a deliberate per-video choice.',
    light: { sat: 1.0, contrast: 1.0, vig: 0.12 },
    fx: { inkPx: 1.2, outline: 8 },
  },
  'cosmic-comic': {
    note: 'Space comic: deep blue-violet shadows, warm highlights, dark space sky, heavy vignette.',
    light: { sat: 1.2, contrast: 1.12, warm: '#ffd0a0', cool: '#8090ff', vig: 0.35, skyTop: '#0a1030', skyHor: '#30204a', fog: '#1a1440' },
    fx: { grain: 0.03 },
  },
  'thick-line': {
    note: 'Bold indie cartoon: world ink 4.5px + character outlines 20 (from 12). Same palette as ricksclips.',
    light: { sat: 1.05 },
    fx: { inkPx: 4.5, outline: 20 },
  },

  // --- COMBINE: halftone shader (tested in this trial) ---
  'newspaper-strip': {
    note: 'Vintage newsprint: B&W + sepia paper tone + coarse halftone dots.',
    light: { sat: 0, contrast: 1.25, warm: '#e8ddc0', cool: '#e8ddc0', vig: 0.25 },
    fx: { halftone: 0.85, htSize: 5, htMono: 1, grain: 0.04 },
  },
  'classic-manga': {
    note: 'Black-and-white manga: pure B&W, high contrast, fine halftone (screentone).',
    light: { sat: 0, contrast: 1.3, warm: '#ffffff', cool: '#ffffff', vig: 0.25 },
    fx: { halftone: 0.6, htSize: 3.5, htMono: 1, inkPx: 2.0 },
  },
  'saturday-hero': {
    note: '1960s superhero comic: bright primaries, colour halftone dots, thick ink + outlines.',
    light: { sat: 1.35, contrast: 1.15, warm: '#ffd080', cool: '#a0c8ff', vig: 0.22 },
    fx: { halftone: 0.5, htSize: 6, htMono: 0, inkPx: 3.5, outline: 16 },
  },

  // --- COMBINE: head-scale (tested in this trial) ---
  'super-deformed': {
    note: 'Chibi: head radius x1.35, body unchanged — big-head / small-body proportions.',
    light: { sat: 1.1, contrast: 1.05 },
    fx: { headScale: 1.35 },
  },
};

export const styleFor = (name) => STYLES[name] || STYLES.ricksclips;
