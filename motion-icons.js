/* ============================================================================
 * MotionIcons — Luxury Animated SVG Tech Stack & Project Artwork Library
 * ----------------------------------------------------------------------------
 * Zero external dependencies. Pure inline SVG + self-injected CSS keyframes.
 * Palette: Singularity Noir & Solar Platinum (Dark) / Precision Titanium (Light).
 *
 * Public API (exposed on window.MotionIcons):
 *   MotionIcons.tech(name, size = 28)          -> Animated inline SVG string
 *   MotionIcons.heroBadge(name, size = 16)     -> Compact badge w/ mini icon
 *   MotionIcons.chip(name, size = 14)          -> Inline wrapped mini SVG icon
 *   MotionIcons.projectArt(id)                 -> Rich 640x400 animated SVG
 *   MotionIcons.projectBadge(id, size = 42)    -> Animated emblem SVG string
 *   MotionIcons.injectStyles()                 -> Idempotent style injection
 *   MotionIcons.normalize(name)                -> Canonical tech slug
 *   MotionIcons.listTech()                     -> Array of canonical tech slugs
 *   MotionIcons.listProjects()                 -> Array of project IDs
 * ============================================================================ */
(function (global) {
  'use strict';

  var STYLE_ID = 'mi-styles';
  var uidCounter = 0;

  function uid(prefix) {
    uidCounter += 1;
    return 'mi-' + prefix + '-' + uidCounter;
  }

  /* --------------------------------------------------------------------------
   * 1. SELF-INJECTED STYLESHEET (Adaptive Dark / Light + Refined Motion)
   * ------------------------------------------------------------------------ */
  var CSS = [
    ':root {',
    '  --mi-ink: #f4f6fa;',
    '  --mi-ink-soft: #c5ccd8;',
    '  --mi-muted: #8d96a5;',
    '  --mi-ink-muted: #8d96a5;',
    '  --mi-gold: #f2b866;',
    '  --mi-gold-bright: #ffd996;',
    '  --mi-verdigris: #7cc4ff;',
    '  --mi-vermilion: #ff8f5c;',
    '  --mi-amber: #f2a45c;',
    '  --mi-panel: rgba(10, 12, 16, 0.88);',
    '  --mi-glass: rgba(12, 14, 19, 0.86);',
    '  --mi-glass-soft: rgba(15, 18, 25, 0.68);',
    '  --mi-glass-top: rgba(20, 24, 34, 0.82);',
    '  --mi-panel-stroke: rgba(242, 184, 102, 0.28);',
    '  --mi-panel-stroke-soft: rgba(124, 196, 255, 0.28);',
    '  --mi-grid-line: rgba(244, 246, 250, 0.055);',
    '  --mi-subtle-fill: rgba(244, 246, 250, 0.05);',
    '  --mi-subtle-stroke: rgba(255, 255, 255, 0.14);',
    '  --mi-shadow-drop: rgba(0, 0, 0, 0.55);',
    '  --mi-py-blue: #4f8ec9;',
    '  --mi-py-blue-hi: #7cc4ff;',
    '  --mi-py-gold: #f2b866;',
    '  --mi-js-tile: #f2b866;',
    '  --mi-js-tile-hi: #ffd996;',
    '  --mi-js-ink: #0a0c10;',
    '  --mi-html: #ff8f5c;',
    '  --mi-css: #7cc4ff;',
    '  --mi-node: #6ad49b;',
    '  --mi-git: #ff8f5c;',
    '  --mi-next-bg: #10131a;',
    '  --mi-next-fg: #f4f6fa;',
    '  --mi-flask-liq: #7cc4ff;',
    '  --mi-flask-liq-2: #f2b866;',
    '}',
    '',
    'html.light, [data-theme="light"] {',
    '  --mi-ink: #0a0c10;',
    '  --mi-ink-soft: #3c4454;',
    '  --mi-muted: #5a6475;',
    '  --mi-ink-muted: #5a6475;',
    '  --mi-gold: #b4741a;',
    '  --mi-gold-bright: #d4902c;',
    '  --mi-verdigris: #1d6fd6;',
    '  --mi-vermilion: #c24124;',
    '  --mi-amber: #b8621c;',
    '  --mi-panel: rgba(255, 255, 255, 0.94);',
    '  --mi-glass: rgba(255, 255, 255, 0.92);',
    '  --mi-glass-soft: rgba(244, 246, 250, 0.84);',
    '  --mi-glass-top: rgba(255, 255, 255, 0.96);',
    '  --mi-panel-stroke: rgba(180, 116, 26, 0.30);',
    '  --mi-panel-stroke-soft: rgba(29, 111, 214, 0.28);',
    '  --mi-grid-line: rgba(10, 12, 16, 0.06);',
    '  --mi-subtle-fill: rgba(10, 12, 16, 0.045);',
    '  --mi-subtle-stroke: rgba(10, 12, 16, 0.12);',
    '  --mi-shadow-drop: rgba(10, 12, 16, 0.12);',
    '  --mi-py-blue: #1d6fd6;',
    '  --mi-py-blue-hi: #3b8ef0;',
    '  --mi-py-gold: #b4741a;',
    '  --mi-js-tile: #d89630;',
    '  --mi-js-tile-hi: #edb04c;',
    '  --mi-js-ink: #0a0c10;',
    '  --mi-html: #c24124;',
    '  --mi-css: #1d6fd6;',
    '  --mi-node: #238a57;',
    '  --mi-git: #c24124;',
    '  --mi-next-bg: #0a0c10;',
    '  --mi-next-fg: #f4f6fa;',
    '  --mi-flask-liq: #1d6fd6;',
    '  --mi-flask-liq-2: #b4741a;',
    '}',
    '',
    '/* Base SVG styling */',
    '.mi-svg {',
    '  display: inline-block;',
    '  vertical-align: middle;',
    '  flex-shrink: 0;',
    '  overflow: visible;',
    '  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), filter 0.45s ease;',
    '}',
    '.mi-art {',
    '  display: block;',
    '  width: 100%;',
    '  height: 100%;',
    '}',
    '.mi-icon-inline {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  line-height: 0;',
    '  flex-shrink: 0;',
    '}',
    '.mi-hero-badge {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 7px;',
    '  padding: 5px 11px 5px 8px;',
    '  border-radius: 999px;',
    '  background: var(--mi-subtle-fill);',
    '  border: 1px solid var(--mi-subtle-stroke);',
    '  color: var(--mi-ink);',
    '  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, monospace);',
    '  font-size: 11px;',
    '  letter-spacing: 0.04em;',
    '  line-height: 1;',
    '  white-space: nowrap;',
    '  transition: border-color 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background 0.35s ease;',
    '}',
    '.mi-hero-badge:hover {',
    '  border-color: var(--mi-gold);',
    '  transform: translateY(-1px);',
    '}',
    '.mi-badge-svg {',
    '  display: block;',
    '  flex-shrink: 0;',
    '}',
    '',
    '/* Hover kinetic amplification */',
    '.skill-tile:hover .mi-svg,',
    '.mi-wrap:hover .mi-svg,',
    '.mi-svg:hover {',
    '  transform: translateY(-1px) scale(1.07);',
    '  filter: drop-shadow(0 0 8px rgba(242, 184, 102, 0.30));',
    '}',
    '.project-card:hover .mi-art-hms .mi-ecg-live { animation-duration: 2.2s; }',
    '.project-card:hover .mi-art-chatbot .mi-ring-cw { animation-duration: 12s; }',
    '.project-card:hover .mi-art-chatbot .mi-ring-ccw { animation-duration: 8s; }',
    '.project-card:hover .mi-art-portfolio .mi-sweep { animation-duration: 2.8s; }',
    '',
    '/* Shared keyframes */',
    '@keyframes mi-spin { to { transform: rotate(360deg); } }',
    '@keyframes mi-spin-rev { to { transform: rotate(-360deg); } }',
    '@keyframes mi-float {',
    '  0%, 100% { transform: translateY(0px); }',
    '  50% { transform: translateY(-2.4px); }',
    '}',
    '@keyframes mi-float-lg {',
    '  0%, 100% { transform: translateY(0px); }',
    '  50% { transform: translateY(-7px); }',
    '}',
    '@keyframes mi-float-alt {',
    '  0%, 100% { transform: translateY(0px); }',
    '  50% { transform: translateY(5px); }',
    '}',
    '@keyframes mi-breathe {',
    '  0%, 100% { transform: scale(1); opacity: 0.92; }',
    '  50% { transform: scale(1.12); opacity: 1; }',
    '}',
    '@keyframes mi-pulse-soft {',
    '  0%, 100% { opacity: 0.45; }',
    '  50% { opacity: 1; }',
    '}',
    '@keyframes mi-blink {',
    '  0%, 42%, 100% { opacity: 0.25; }',
    '  55%, 80% { opacity: 1; }',
    '}',
    '',
    '/* Python — opposing twin-serpent glide & glowing eyes */',
    '@keyframes mi-py-top {',
    '  0%, 100% { transform: translate(0px, 0px); }',
    '  50% { transform: translate(0.9px, -1.1px); }',
    '}',
    '@keyframes mi-py-bot {',
    '  0%, 100% { transform: translate(0px, 0px); }',
    '  50% { transform: translate(-0.9px, 1.1px); }',
    '}',
    '@keyframes mi-py-eye {',
    '  0%, 70%, 100% { opacity: 0.9; transform: scale(1); }',
    '  84% { opacity: 1; transform: scale(1.38); }',
    '}',
    '.mi-python .mi-py-a { animation: mi-py-top 4.2s ease-in-out infinite; transform-origin: center; }',
    '.mi-python .mi-py-b { animation: mi-py-bot 4.2s ease-in-out infinite; transform-origin: center; }',
    '.mi-python .mi-eye { transform-box: fill-box; transform-origin: center; animation: mi-py-eye 3.4s ease-in-out infinite; }',
    '.mi-python .mi-eye-2 { animation-delay: 1.7s; }',
    '.skill-tile:hover .mi-python .mi-py-a, .mi-wrap:hover .mi-python .mi-py-a { animation-duration: 1.8s; }',
    '.skill-tile:hover .mi-python .mi-py-b, .mi-wrap:hover .mi-python .mi-py-b { animation-duration: 1.8s; }',
    '',
    '/* Java — rising sinuous steam & warm saucer pulse */',
    '@keyframes mi-steam {',
    '  0% { transform: translateY(3px) scaleY(0.75); opacity: 0; }',
    '  28% { opacity: 0.95; }',
    '  75% { opacity: 0.6; }',
    '  100% { transform: translateY(-6.5px) scaleY(1.08); opacity: 0; }',
    '}',
    '@keyframes mi-saucer {',
    '  0%, 100% { opacity: 0.65; transform: scaleX(1); }',
    '  50% { opacity: 1; transform: scaleX(1.05); }',
    '}',
    '.mi-java .mi-steam-1 { transform-box: fill-box; transform-origin: bottom center; animation: mi-steam 2.8s ease-in-out infinite; }',
    '.mi-java .mi-steam-2 { transform-box: fill-box; transform-origin: bottom center; animation: mi-steam 2.8s ease-in-out 0.9s infinite; }',
    '.mi-java .mi-steam-3 { transform-box: fill-box; transform-origin: bottom center; animation: mi-steam 2.8s ease-in-out 1.8s infinite; }',
    '.mi-java .mi-saucer { transform-box: fill-box; transform-origin: center; animation: mi-saucer 3.6s ease-in-out infinite; }',
    '.skill-tile:hover .mi-java .mi-steam-1,',
    '.skill-tile:hover .mi-java .mi-steam-2,',
    '.skill-tile:hover .mi-java .mi-steam-3 { animation-duration: 1.5s; }',
    '',
    '/* JavaScript — electric shimmer sweep & kinetic corner pulse */',
    '@keyframes mi-shimmer {',
    '  0% { transform: translateX(-52px); opacity: 0; }',
    '  18% { opacity: 0.72; }',
    '  55% { opacity: 0.55; }',
    '  100% { transform: translateX(52px); opacity: 0; }',
    '}',
    '@keyframes mi-corner-spark {',
    '  0%, 100% { opacity: 0.35; transform: scale(0.8); }',
    '  50% { opacity: 1; transform: scale(1.35); }',
    '}',
    '.mi-javascript .mi-beam { animation: mi-shimmer 3.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }',
    '.mi-javascript .mi-spark { transform-box: fill-box; transform-origin: center; animation: mi-corner-spark 2.1s ease-in-out infinite; }',
    '.skill-tile:hover .mi-javascript .mi-beam, .mi-wrap:hover .mi-javascript .mi-beam { animation-duration: 1.7s; }',
    '',
    '/* HTML / CSS — twin isometric code shields breathing apart */',
    '@keyframes mi-shield-front {',
    '  0%, 100% { transform: translate(0px, 0px); }',
    '  50% { transform: translate(-2px, 1.4px); }',
    '}',
    '@keyframes mi-shield-back {',
    '  0%, 100% { transform: translate(0px, 0px); }',
    '  50% { transform: translate(2.2px, -1.6px); }',
    '}',
    '@keyframes mi-scan-diag {',
    '  0% { transform: translate(-26px, -26px); opacity: 0; }',
    '  30% { opacity: 0.7; }',
    '  70% { opacity: 0.5; }',
    '  100% { transform: translate(26px, 26px); opacity: 0; }',
    '}',
    '.mi-html-css .mi-sh-front { animation: mi-shield-front 3.8s ease-in-out infinite; }',
    '.mi-html-css .mi-sh-back { animation: mi-shield-back 3.8s ease-in-out infinite; }',
    '.mi-html-css .mi-scan { animation: mi-scan-diag 4s ease-in-out infinite; }',
    '.skill-tile:hover .mi-html-css .mi-sh-front, .skill-tile:hover .mi-html-css .mi-sh-back { animation-duration: 1.9s; }',
    '',
    '/* React — pulsing nucleus & gently wobbling atom halo */',
    '@keyframes mi-react-halo {',
    '  0%, 100% { opacity: 0.78; }',
    '  50% { opacity: 1; }',
    '}',
    '.mi-react .mi-atom-core { transform-box: fill-box; transform-origin: center; animation: mi-breathe 2.6s ease-in-out infinite; }',
    '.mi-react .mi-orbit-set { transform-origin: 24px 24px; animation: mi-spin 22s linear infinite; }',
    '.mi-react .mi-ring { animation: mi-react-halo 3.6s ease-in-out infinite; }',
    '.skill-tile:hover .mi-react .mi-orbit-set, .mi-wrap:hover .mi-react .mi-orbit-set { animation-duration: 9s; }',
    '',
    '/* Next.js — diagonal beam sweep & orbiting micro-arc */',
    '@keyframes mi-next-arc { to { transform: rotate(360deg); } }',
    '.mi-nextjs .mi-beam { animation: mi-shimmer 4.2s ease-in-out infinite; }',
    '.mi-nextjs .mi-arc { transform-origin: 24px 24px; animation: mi-next-arc 6.8s linear infinite; }',
    '.skill-tile:hover .mi-nextjs .mi-arc, .mi-wrap:hover .mi-nextjs .mi-arc { animation-duration: 2.8s; }',
    '',
    '/* Python Flask — rising bubbles & wobbling liquid meniscus */',
    '@keyframes mi-bubble {',
    '  0% { transform: translateY(4px) scale(0.55); opacity: 0; }',
    '  20% { opacity: 0.92; }',
    '  80% { opacity: 0.78; }',
    '  100% { transform: translateY(-15px) scale(1.05); opacity: 0; }',
    '}',
    '@keyframes mi-wave-x {',
    '  0%, 100% { transform: translateX(-2px); }',
    '  50% { transform: translateX(2px); }',
    '}',
    '.mi-flask .mi-liq { animation: mi-wave-x 3.2s ease-in-out infinite; }',
    '.mi-flask .mi-b1 { transform-box: fill-box; transform-origin: center; animation: mi-bubble 2.4s ease-in infinite; }',
    '.mi-flask .mi-b2 { transform-box: fill-box; transform-origin: center; animation: mi-bubble 2.9s ease-in 0.8s infinite; }',
    '.mi-flask .mi-b3 { transform-box: fill-box; transform-origin: center; animation: mi-bubble 2.2s ease-in 1.5s infinite; }',
    '.mi-flask .mi-b4 { transform-box: fill-box; transform-origin: center; animation: mi-bubble 3.2s ease-in 0.4s infinite; }',
    '.skill-tile:hover .mi-flask .mi-b1, .skill-tile:hover .mi-flask .mi-b2, .skill-tile:hover .mi-flask .mi-b3 { animation-duration: 1.3s; }',
    '',
    '/* MySQL / SQL — vertical query scan ring & blinking LED dots */',
    '@keyframes mi-sql-scan {',
    '  0% { transform: translateY(-13px); opacity: 0; }',
    '  18% { opacity: 0.95; }',
    '  82% { opacity: 0.95; }',
    '  100% { transform: translateY(15px); opacity: 0; }',
    '}',
    '.mi-sql .mi-scan-ring { animation: mi-sql-scan 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; }',
    '.mi-sql .mi-led-1 { animation: mi-blink 2s ease-in-out infinite; }',
    '.mi-sql .mi-led-2 { animation: mi-blink 2s ease-in-out 0.65s infinite; }',
    '.mi-sql .mi-led-3 { animation: mi-blink 2s ease-in-out 1.3s infinite; }',
    '.skill-tile:hover .mi-sql .mi-scan-ring, .mi-wrap:hover .mi-sql .mi-scan-ring { animation-duration: 1.5s; }',
    '',
    '/* Node.js — pulsing hexagonal vertices & core breath */',
    '@keyframes mi-vertex {',
    '  0%, 100% { transform: scale(0.8); opacity: 0.42; }',
    '  30% { transform: scale(1.42); opacity: 1; }',
    '  65% { transform: scale(0.95); opacity: 0.62; }',
    '}',
    '.mi-nodejs .mi-hex-core { transform-box: fill-box; transform-origin: center; animation: mi-breathe 3.2s ease-in-out infinite; }',
    '.mi-nodejs .mi-v1 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 0.0s infinite; }',
    '.mi-nodejs .mi-v2 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 0.4s infinite; }',
    '.mi-nodejs .mi-v3 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 0.8s infinite; }',
    '.mi-nodejs .mi-v4 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 1.2s infinite; }',
    '.mi-nodejs .mi-v5 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 1.6s infinite; }',
    '.mi-nodejs .mi-v6 { transform-box: fill-box; transform-origin: center; animation: mi-vertex 2.4s ease-in-out 2.0s infinite; }',
    '',
    '/* Git / GitHub — pulsing commit nodes */',
    '@keyframes mi-node-ping {',
    '  0%, 100% { transform: scale(1); opacity: 0.6; }',
    '  50% { transform: scale(1.65); opacity: 0; }',
    '}',
    '.mi-git .mi-ping { transform-box: fill-box; transform-origin: center; animation: mi-node-ping 2.8s ease-out infinite; }',
    '.mi-git .mi-ping-2 { animation-delay: 1.4s; }',
    '',
    '/* Machine Learning — cascading 3-layer neural synapse firing */',
    '@keyframes mi-neuron-l1 {',
    '  0%, 38%, 100% { opacity: 0.48; transform: scale(0.95); }',
    '  14% { opacity: 1; transform: scale(1.24); }',
    '}',
    '@keyframes mi-neuron-l2 {',
    '  0%, 26%, 68%, 100% { opacity: 0.48; transform: scale(0.95); }',
    '  45% { opacity: 1; transform: scale(1.26); }',
    '}',
    '@keyframes mi-neuron-l3 {',
    '  0%, 56%, 100% { opacity: 0.48; transform: scale(0.95); }',
    '  78% { opacity: 1; transform: scale(1.3); }',
    '}',
    '@keyframes mi-synapse-flow {',
    '  0% { stroke-dashoffset: 26; opacity: 0.25; }',
    '  40% { opacity: 0.95; }',
    '  100% { stroke-dashoffset: 0; opacity: 0.25; }',
    '}',
    '.mi-ml .mi-n1 { transform-box: fill-box; transform-origin: center; animation: mi-neuron-l1 2.8s ease-in-out infinite; }',
    '.mi-ml .mi-n2 { transform-box: fill-box; transform-origin: center; animation: mi-neuron-l2 2.8s ease-in-out infinite; }',
    '.mi-ml .mi-n3 { transform-box: fill-box; transform-origin: center; animation: mi-neuron-l3 2.8s ease-in-out infinite; }',
    '.mi-ml .mi-syn { stroke-dasharray: 5 8; animation: mi-synapse-flow 2.2s linear infinite; }',
    '.mi-ml .mi-syn-2 { animation-delay: 0.45s; }',
    '.skill-tile:hover .mi-ml .mi-syn, .mi-wrap:hover .mi-ml .mi-syn { animation-duration: 1.1s; }',
    '',
    '/* Tailwind — flowing aerodynamic wave ribbons */',
    '@keyframes mi-tw-a {',
    '  0%, 100% { transform: translateX(-1.4px) translateY(0px); }',
    '  50% { transform: translateX(1.6px) translateY(-1px); }',
    '}',
    '@keyframes mi-tw-b {',
    '  0%, 100% { transform: translateX(1.4px) translateY(0px); }',
    '  50% { transform: translateX(-1.6px) translateY(1px); }',
    '}',
    '.mi-tailwind .mi-tw-top { animation: mi-tw-a 3.4s ease-in-out infinite; }',
    '.mi-tailwind .mi-tw-bot { animation: mi-tw-b 3.4s ease-in-out infinite; }',
    '',
    '/* ----------------------------------------------------------------------',
    ' * Project Artworks & Project Badges',
    ' * -------------------------------------------------------------------- */',
    '@keyframes mi-ecg-draw {',
    '  0% { stroke-dashoffset: 620; opacity: 0.2; }',
    '  12% { opacity: 1; }',
    '  72% { stroke-dashoffset: 0; opacity: 1; }',
    '  90% { opacity: 0.35; }',
    '  100% { stroke-dashoffset: -620; opacity: 0; }',
    '}',
    '@keyframes mi-ecg-mini {',
    '  0% { stroke-dashoffset: 64; opacity: 0.3; }',
    '  55% { stroke-dashoffset: 0; opacity: 1; }',
    '  100% { stroke-dashoffset: -64; opacity: 0.2; }',
    '}',
    '@keyframes mi-radar {',
    '  0% { transform: scale(0.35); opacity: 0.85; }',
    '  100% { transform: scale(2.4); opacity: 0; }',
    '}',
    '@keyframes mi-bar-eq {',
    '  0%, 100% { transform: scaleY(0.28); }',
    '  50% { transform: scaleY(1); }',
    '}',
    '@keyframes mi-bar-fill {',
    '  0%, 100% { transform: scaleX(0.76); }',
    '  50% { transform: scaleX(1); }',
    '}',
    '@keyframes mi-typing {',
    '  0%, 60%, 100% { transform: translateY(0px); opacity: 0.35; }',
    '  30% { transform: translateY(-3px); opacity: 1; }',
    '}',
    '@keyframes mi-grid-sweep {',
    '  0% { transform: translateY(-130px); opacity: 0; }',
    '  18% { opacity: 0.65; }',
    '  82% { opacity: 0.65; }',
    '  100% { transform: translateY(150px); opacity: 0; }',
    '}',
    '@keyframes mi-signal-shift {',
    '  0% { transform: translateX(0px); }',
    '  100% { transform: translateX(-96px); }',
    '}',
    '@keyframes mi-plane-sweep {',
    '  0% { transform: translateX(-280px) skewX(-22deg); opacity: 0; }',
    '  20% { opacity: 0.42; }',
    '  62% { opacity: 0.25; }',
    '  100% { transform: translateX(460px) skewX(-22deg); opacity: 0; }',
    '}',
    '',
    '/* HMS artwork */',
    '.mi-art-hms .mi-float-card { animation: mi-float-lg 7s ease-in-out infinite; }',
    '.mi-art-hms .mi-ecg-live { stroke-dasharray: 620; animation: mi-ecg-draw 3.8s cubic-bezier(0.35, 0, 0.25, 1) infinite; }',
    '.mi-art-hms .mi-radar-ring { transform-box: fill-box; transform-origin: center; animation: mi-radar 3.2s ease-out infinite; }',
    '.mi-art-hms .mi-radar-ring-2 { animation-delay: 1.6s; }',
    '.mi-art-hms .mi-sql-beam { animation: mi-grid-sweep 5.2s ease-in-out infinite; }',
    '.mi-art-hms .mi-cross-pulse { transform-box: fill-box; transform-origin: center; animation: mi-breathe 2.2s ease-in-out infinite; }',
    '.mi-art-hms .mi-bed-bar { transform-box: fill-box; transform-origin: left center; animation: mi-bar-fill 4s ease-in-out infinite; }',
    '.mi-art-hms .mi-bed-bar-2 { animation-delay: 0.8s; }',
    '.mi-art-hms .mi-bed-bar-3 { animation-delay: 1.6s; }',
    '.mi-art-hms .mi-led { animation: mi-blink 2.4s ease-in-out infinite; }',
    '.mi-art-hms .mi-led-2 { animation-delay: 0.8s; }',
    '',
    '/* Chatbot artwork */',
    '.mi-art-chatbot .mi-ring-cw { transform-origin: 320px 200px; animation: mi-spin 26s linear infinite; }',
    '.mi-art-chatbot .mi-ring-ccw { transform-origin: 320px 200px; animation: mi-spin-rev 18s linear infinite; }',
    '.mi-art-chatbot .mi-core-glow { transform-box: fill-box; transform-origin: center; animation: mi-breathe 4.4s ease-in-out infinite; }',
    '.mi-art-chatbot .mi-eq { transform-box: fill-box; transform-origin: center; animation: mi-bar-eq 1.35s ease-in-out infinite; }',
    '.mi-art-chatbot .mi-eq-1 { animation-delay: 0.00s; animation-duration: 1.2s; }',
    '.mi-art-chatbot .mi-eq-2 { animation-delay: 0.22s; animation-duration: 1.5s; }',
    '.mi-art-chatbot .mi-eq-3 { animation-delay: 0.44s; animation-duration: 1.05s; }',
    '.mi-art-chatbot .mi-eq-4 { animation-delay: 0.14s; animation-duration: 1.4s; }',
    '.mi-art-chatbot .mi-eq-5 { animation-delay: 0.36s; animation-duration: 1.25s; }',
    '.mi-art-chatbot .mi-eq-6 { animation-delay: 0.56s; animation-duration: 1.45s; }',
    '.mi-art-chatbot .mi-bubble-a { animation: mi-float-lg 6.2s ease-in-out infinite; }',
    '.mi-art-chatbot .mi-bubble-b { animation: mi-float-alt 6.8s ease-in-out infinite; }',
    '.mi-art-chatbot .mi-tdot { transform-box: fill-box; transform-origin: center; animation: mi-typing 1.4s ease-in-out infinite; }',
    '.mi-art-chatbot .mi-tdot-2 { animation-delay: 0.18s; }',
    '.mi-art-chatbot .mi-tdot-3 { animation-delay: 0.36s; }',
    '',
    '/* Portfolio artwork */',
    '.mi-art-portfolio .mi-plane-1 { animation: mi-float-lg 7.4s ease-in-out infinite; }',
    '.mi-art-portfolio .mi-plane-2 { animation: mi-float-lg 7.4s ease-in-out 0.35s infinite; }',
    '.mi-art-portfolio .mi-plane-3 { animation: mi-float-lg 7.4s ease-in-out 0.7s infinite; }',
    '.mi-art-portfolio .mi-signal-line { animation: mi-signal-shift 5.6s linear infinite; }',
    '.mi-art-portfolio .mi-signal-line-2 { animation: mi-signal-shift 8.4s linear infinite; }',
    '.mi-art-portfolio .mi-sweep { animation: mi-plane-sweep 5.4s cubic-bezier(0.35, 0, 0.25, 1) infinite; }',
    '.mi-art-portfolio .mi-reticle-spin { transform-origin: 540px 88px; animation: mi-spin 22s linear infinite; }',
    '.mi-art-portfolio .mi-beacon-pulse { transform-box: fill-box; transform-origin: center; animation: mi-radar 2.6s ease-out infinite; }',
    '',
    '/* Project Badges */',
    '.mi-pbadge-hms .mi-ecg-mini { stroke-dasharray: 64; animation: mi-ecg-mini 2.8s ease-in-out infinite; }',
    '.mi-pbadge-hms .mi-pb-cross { transform-box: fill-box; transform-origin: center; animation: mi-breathe 2.4s ease-in-out infinite; }',
    '.mi-pbadge-chatbot .mi-pb-ring { transform-origin: 21px 21px; animation: mi-spin 12s linear infinite; }',
    '.mi-pbadge-chatbot .mi-pb-eq { transform-box: fill-box; transform-origin: center; animation: mi-bar-eq 1.2s ease-in-out infinite; }',
    '.mi-pbadge-chatbot .mi-pb-eq2 { animation-delay: 0.25s; animation-duration: 1.45s; }',
    '.mi-pbadge-chatbot .mi-pb-eq3 { animation-delay: 0.45s; animation-duration: 1.1s; }',
    '.mi-pbadge-portfolio .mi-pb-l1 { animation: mi-float 3.8s ease-in-out infinite; }',
    '.mi-pbadge-portfolio .mi-pb-l2 { animation: mi-float 3.8s ease-in-out 0.4s infinite; }',
    '.mi-pbadge-portfolio .mi-pb-orbit { transform-origin: 21px 21px; animation: mi-spin 7.5s linear infinite; }',
    '',
    '/* Accessibility: Reduced motion */',
    '@media (prefers-reduced-motion: reduce) {',
    '  .mi-svg, .mi-svg *, .mi-art, .mi-art *, .mi-badge-svg, .mi-badge-svg * {',
    '    animation: none !important;',
    '    transition: none !important;',
    '  }',
    '  .mi-art-hms .mi-ecg-live, .mi-pbadge-hms .mi-ecg-mini {',
    '    stroke-dashoffset: 0 !important;',
    '    opacity: 1 !important;',
    '  }',
    '  .mi-ml .mi-syn {',
    '    stroke-dasharray: none !important;',
    '    opacity: 0.65 !important;',
    '  }',
    '  .mi-javascript .mi-beam, .mi-nextjs .mi-beam, .mi-html-css .mi-scan, .mi-art-portfolio .mi-sweep {',
    '    opacity: 0 !important;',
    '  }',
    '}'
  ].join('\n');

  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function syncReducedMotion() {
    if (typeof window === 'undefined' || !window.matchMedia || typeof document === 'undefined') return;
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    function apply(matches) {
      var svgs = document.querySelectorAll('.mi-svg, .mi-art, .mi-badge-svg');
      for (var i = 0; i < svgs.length; i++) {
        var el = svgs[i];
        if (matches && typeof el.pauseAnimations === 'function') {
          el.pauseAnimations();
        } else if (!matches && typeof el.unpauseAnimations === 'function') {
          el.unpauseAnimations();
        }
      }
    }
    apply(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', function (e) { apply(e.matches); });
    }
  }

  /* --------------------------------------------------------------------------
   * 2. NAME NORMALIZATION / ALIAS MAP
   * ------------------------------------------------------------------------ */
  var ALIASES = {
    'python': 'python',
    'py': 'python',
    'java': 'java',
    'javascript': 'javascript',
    'js': 'javascript',
    'es6': 'javascript',
    'es6+': 'javascript',
    'html / css': 'html-css',
    'html/css': 'html-css',
    'html': 'html-css',
    'html5': 'html-css',
    'css': 'html-css',
    'css3': 'html-css',
    'react': 'react',
    'reactjs': 'react',
    'react.js': 'react',
    'next.js': 'nextjs',
    'nextjs': 'nextjs',
    'next': 'nextjs',
    'python flask': 'flask',
    'flask': 'flask',
    'mysql / sql': 'sql',
    'mysql/sql': 'sql',
    'mysql': 'sql',
    'sql': 'sql',
    'database': 'sql',
    'databases': 'sql',
    'node.js': 'nodejs',
    'nodejs': 'nodejs',
    'node': 'nodejs',
    'git / github': 'git',
    'git/github': 'git',
    'git': 'git',
    'github': 'git',
    'machine learning': 'ml',
    'ml': 'ml',
    'ai': 'ml',
    'nlp': 'ml',
    'neural': 'ml',
    'tailwind': 'tailwind',
    'tailwindcss': 'tailwind',
    'tailwind css': 'tailwind'
  };

  function normalize(name) {
    if (!name) return 'javascript';
    var key = String(name).trim().toLowerCase();
    if (ALIASES[key]) return ALIASES[key];
    var compact = key.replace(/[^a-z0-9]/g, '');
    if (ALIASES[compact]) return ALIASES[compact];
    if (key.indexOf('flask') !== -1) return 'flask';
    if (key.indexOf('python') !== -1) return 'python';
    if (key.indexOf('javascript') !== -1) return 'javascript';
    if (key.indexOf('java') !== -1) return 'java';
    if (key.indexOf('html') !== -1 || key.indexOf('css') !== -1) return 'html-css';
    if (key.indexOf('tailwind') !== -1) return 'tailwind';
    if (key.indexOf('react') !== -1) return 'react';
    if (key.indexOf('next') !== -1) return 'nextjs';
    if (key.indexOf('sql') !== -1 || key.indexOf('data') !== -1) return 'sql';
    if (key.indexOf('node') !== -1) return 'nodejs';
    if (key.indexOf('git') !== -1) return 'git';
    if (key.indexOf('machine') !== -1 || key.indexOf('nlp') !== -1 || key.indexOf('ai') !== -1) return 'ml';
    return 'javascript';
  }

  /* --------------------------------------------------------------------------
   * 3. REAL ANIMATED TECH STACK ICON BUILDERS (48x48 viewBox)
   * ------------------------------------------------------------------------ */
  function wrapTech(slug, size, inner) {
    var px = Number(size) || 28;
    return (
      '<svg class="mi-svg mi-' + slug + '" width="' + px + '" height="' + px + '" ' +
      'viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      inner +
      '</svg>'
    );
  }

  var TECH_BUILDERS = {
    /* Authentic interlocking twin-serpent Python emblem */
    python: function () {
      var gA = uid('pyA');
      var gB = uid('pyB');
      return (
        '<defs>' +
          '<linearGradient id="' + gA + '" x1="8" y1="6" x2="34" y2="28" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-py-blue-hi)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-py-blue)"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + gB + '" x1="16" y1="20" x2="40" y2="42" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-gold-bright)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-py-gold)"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<g class="mi-py-a">' +
          '<path d="M23.8 6.5c-4.7 0-8.1 1.4-8.1 5.1v3.7h8.2v1.6H12.2c-3.5 0-6.2 2.4-6.2 7.1 0 4.6 2.1 7.1 5.3 7.1h3.1v-4.2c0-3.5 2.9-6.2 6.6-6.2h7.9c2.5 0 4.4-1.9 4.4-4.5V11.6c0-3.4-3.1-5.1-9.5-5.1z" fill="url(#' + gA + ')"/>' +
          '<circle class="mi-eye" cx="19.3" cy="11.4" r="1.55" style="fill:var(--mi-ink)"/>' +
        '</g>' +
        '<g class="mi-py-b">' +
          '<path d="M24.2 41.5c4.7 0 8.1-1.4 8.1-5.1v-3.7h-8.2v-1.6h11.7c3.5 0 6.2-2.4 6.2-7.1 0-4.6-2.1-7.1-5.3-7.1h-3.1v4.2c0 3.5-2.9 6.2-6.6 6.2h-7.9c-2.5 0-4.4 1.9-4.4 4.5v4.6c0 3.4 3.1 5.1 9.5 5.1z" fill="url(#' + gB + ')"/>' +
          '<circle class="mi-eye mi-eye-2" cx="28.7" cy="36.6" r="1.55" style="fill:var(--mi-js-ink)"/>' +
        '</g>'
      );
    },

    /* Authentic Java coffee cup with sinuous rising steam & amber saucer */
    java: function () {
      var gCup = uid('jvCup');
      var gStm = uid('jvStm');
      return (
        '<defs>' +
          '<linearGradient id="' + gCup + '" x1="12" y1="21" x2="34" y2="39" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-ink)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-ink-soft)"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + gStm + '" x1="24" y1="6" x2="24" y2="22" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-vermilion)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-gold)"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<!-- Rising steam ribbons -->' +
        '<path class="mi-steam-1" d="M19 19c-2.2-2.4 2.2-4.6 0-7.4-.9-1.1-1.3-2.1-.6-3.1" stroke="url(#' + gStm + ')" stroke-width="2" stroke-linecap="round" fill="none"/>' +
        '<path class="mi-steam-2" d="M24.5 18.5c2.2-2.6-2.4-5.2.2-8.2.9-1 1-2 .3-3" stroke="url(#' + gStm + ')" stroke-width="2.1" stroke-linecap="round" fill="none"/>' +
        '<path class="mi-steam-3" d="M30 19.5c-1.8-2 1.8-3.8-.1-6.2-.6-.8-.8-1.6-.2-2.4" stroke="url(#' + gStm + ')" stroke-width="1.8" stroke-linecap="round" fill="none"/>' +
        '<!-- Cup body & handle -->' +
        '<path d="M12.5 22.5h20.2v7.6c0 5.4-4.2 9.4-10.1 9.4s-10.1-4-10.1-9.4v-7.6z" fill="url(#' + gCup + ')" fill-opacity="0.16" stroke="url(#' + gCup + ')" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M32.7 24.4h2.5a3.7 3.7 0 0 1 0 7.4h-2.9" style="stroke:var(--mi-gold)" stroke-width="1.9" stroke-linecap="round" fill="none"/>' +
        '<line x1="14.5" y1="26.2" x2="30.7" y2="26.2" style="stroke:var(--mi-amber)" stroke-width="1.3" stroke-opacity="0.7" stroke-linecap="round"/>' +
        '<!-- Saucer ellipse pulse -->' +
        '<ellipse class="mi-saucer" cx="22.8" cy="41.4" rx="13.2" ry="2.2" style="fill:var(--mi-vermilion);fill-opacity:0.22;stroke:var(--mi-amber)" stroke-width="1.4"/>'
      );
    },

    /* Sharp JS monogram tile with electric shimmer beam & kinetic corner spark */
    javascript: function () {
      var clip = uid('jsClip');
      var gTile = uid('jsTile');
      var gBeam = uid('jsBeam');
      return (
        '<defs>' +
          '<clipPath id="' + clip + '"><rect x="7" y="7" width="34" height="34" rx="7"/></clipPath>' +
          '<linearGradient id="' + gTile + '" x1="7" y1="7" x2="41" y2="41" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-js-tile-hi)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-js-tile)"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + gBeam + '" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>' +
            '<stop offset="50%" stop-color="#ffffff" stop-opacity="0.65"/>' +
            '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect x="7" y="7" width="34" height="34" rx="7" fill="url(#' + gTile + ')"/>' +
        '<g clip-path="url(#' + clip + ')">' +
          '<rect class="mi-beam" x="10" y="-4" width="12" height="58" transform="rotate(24 24 24)" fill="url(#' + gBeam + ')"/>' +
        '</g>' +
        '<rect x="7" y="7" width="34" height="34" rx="7" style="stroke:var(--mi-ink);stroke-opacity:0.16" stroke-width="1.2"/>' +
        '<!-- Crisp JS monogram -->' +
        '<path d="M23.5 22v10.2c0 2.5-1.3 4-3.7 4-1.5 0-2.6-.7-3.3-1.8l2-1.4c.4.6.8 1 1.4 1 .8 0 1.2-.4 1.2-1.6V22h2.4z" style="fill:var(--mi-js-ink)"/>' +
        '<path d="M26.6 33.8l2-1.3c.6 1 1.4 1.6 2.8 1.6 1.2 0 1.9-.6 1.9-1.4 0-.9-.7-1.3-2-1.9l-.7-.3c-2.1-.9-3.5-2-3.5-4.3 0-2.2 1.7-3.8 4.2-3.8 1.8 0 3.1.6 4.1 2.2l-2 1.3c-.5-.8-1-1.2-2-1.2-.9 0-1.5.6-1.5 1.3 0 .9.6 1.2 1.8 1.8l.7.3c2.5 1.1 3.8 2.1 3.8 4.5 0 2.6-2 4-4.7 4-2.6 0-4.2-1.2-4.9-2.9z" style="fill:var(--mi-js-ink)"/>' +
        '<!-- Electric corner spark -->' +
        '<circle class="mi-spark" cx="37.5" cy="10.5" r="2.1" style="fill:var(--mi-verdigris)"/>' +
        '<circle cx="37.5" cy="10.5" r="0.9" style="fill:#f4f6fa"/>'
      );
    },

    /* Twin layered isometric HTML/CSS code shields breathing apart */
    'html-css': function () {
      var clip = uid('hcClip');
      var gScan = uid('hcScan');
      return (
        '<defs>' +
          '<linearGradient id="' + gScan + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" style="stop-color:var(--mi-ink);stop-opacity:0"/>' +
            '<stop offset="50%" style="stop-color:var(--mi-ink);stop-opacity:0.55"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-ink);stop-opacity:0"/>' +
          '</linearGradient>' +
          '<clipPath id="' + clip + '"><rect x="4" y="4" width="40" height="40" rx="8"/></clipPath>' +
        '</defs>' +
        '<!-- Back CSS shield (Verdigris) -->' +
        '<g class="mi-sh-back">' +
          '<path d="M18.5 7.5h21l-1.9 21.8-8.6 2.8-8.6-2.8L18.5 7.5z" style="fill:var(--mi-css);fill-opacity:0.2;stroke:var(--mi-css)" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M23.5 14h11l-.5 5.2h-7l.3 3.2h6.4l-.6 5.6-4.1 1.3-4.1-1.3-.3-2.5" style="stroke:var(--mi-css)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '</g>' +
        '<!-- Front HTML shield (Vermilion) -->' +
        '<g class="mi-sh-front">' +
          '<path d="M8.5 15.5h21l-1.9 21.8-8.6 2.8-8.6-2.8L8.5 15.5z" style="fill:var(--mi-glass);stroke:var(--mi-html)" stroke-width="1.75" stroke-linejoin="round"/>' +
          '<path d="M16.2 22.8l-3.4 3.5 3.4 3.5M21.8 22.8l3.4 3.5-3.4 3.5M19.8 21.6l-1.6 9.4" style="stroke:var(--mi-html)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '</g>' +
        '<g clip-path="url(#' + clip + ')">' +
          '<rect class="mi-scan" x="12" y="10" width="24" height="4" transform="rotate(-45 24 24)" fill="url(#' + gScan + ')"/>' +
        '</g>'
      );
    },

    /* Authentic React 3-ring elliptical atom with continuously orbiting electrons */
    react: function () {
      var p1 = uid('rP1');
      var p2 = uid('rP2');
      var p3 = uid('rP3');
      var ePath = 'M 5 24 A 19 7.2 0 1 0 43 24 A 19 7.2 0 1 0 5 24 Z';
      return (
        '<defs>' +
          '<path id="' + p1 + '" d="' + ePath + '"/>' +
          '<path id="' + p2 + '" d="' + ePath + '"/>' +
          '<path id="' + p3 + '" d="' + ePath + '"/>' +
        '</defs>' +
        '<g class="mi-orbit-set">' +
          '<!-- Ring 1 (0 deg) -->' +
          '<g transform="rotate(0 24 24)">' +
            '<ellipse class="mi-ring" cx="24" cy="24" rx="19" ry="7.2" style="stroke:var(--mi-verdigris)" stroke-width="1.5" fill="none"/>' +
            '<circle r="2.2" style="fill:var(--mi-gold-bright)">' +
              '<animateMotion dur="3.6s" repeatCount="indefinite"><mpath href="#' + p1 + '"/></animateMotion>' +
            '</circle>' +
          '</g>' +
          '<!-- Ring 2 (60 deg) -->' +
          '<g transform="rotate(60 24 24)">' +
            '<ellipse class="mi-ring" cx="24" cy="24" rx="19" ry="7.2" style="stroke:var(--mi-verdigris)" stroke-width="1.5" stroke-opacity="0.88" fill="none"/>' +
            '<circle r="2.2" style="fill:var(--mi-verdigris)">' +
              '<animateMotion dur="4.2s" begin="-1.4s" repeatCount="indefinite"><mpath href="#' + p2 + '"/></animateMotion>' +
            '</circle>' +
          '</g>' +
          '<!-- Ring 3 (120 deg) -->' +
          '<g transform="rotate(120 24 24)">' +
            '<ellipse class="mi-ring" cx="24" cy="24" rx="19" ry="7.2" style="stroke:var(--mi-gold)" stroke-width="1.45" stroke-opacity="0.82" fill="none"/>' +
            '<circle r="2.1" style="fill:var(--mi-ink)">' +
              '<animateMotion dur="3.9s" begin="-2.6s" repeatCount="indefinite"><mpath href="#' + p3 + '"/></animateMotion>' +
            '</circle>' +
          '</g>' +
        '</g>' +
        '<!-- Pulsing nucleus core -->' +
        '<circle class="mi-atom-core" cx="24" cy="24" r="3.4" style="fill:var(--mi-verdigris)"/>' +
        '<circle cx="24" cy="24" r="1.4" style="fill:#f4f6fa"/>'
      );
    },

    /* Crisp circular Next.js monogram N emblem with beam sweep & orbiting arc */
    nextjs: function () {
      var clip = uid('nxClip');
      var gN = uid('nxG');
      var gBeam = uid('nxB');
      return (
        '<defs>' +
          '<clipPath id="' + clip + '"><circle cx="24" cy="24" r="15.5"/></clipPath>' +
          '<linearGradient id="' + gN + '" x1="27" y1="26" x2="36" y2="38" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-next-fg)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-next-fg);stop-opacity:0"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + gBeam + '" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" style="stop-color:var(--mi-gold);stop-opacity:0"/>' +
            '<stop offset="50%" style="stop-color:var(--mi-gold);stop-opacity:0.55"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-gold);stop-opacity:0"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<!-- Orbiting outer micro-arc -->' +
        '<g class="mi-arc">' +
          '<path d="M24 4.2a19.8 19.8 0 0 1 15.8 7.9" style="stroke:var(--mi-gold)" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
          '<circle cx="39.8" cy="12.1" r="1.5" style="fill:var(--mi-verdigris)"/>' +
        '</g>' +
        '<circle cx="24" cy="24" r="16" style="fill:var(--mi-next-bg);stroke:var(--mi-panel-stroke)" stroke-width="1.4"/>' +
        '<g clip-path="url(#' + clip + ')">' +
          '<rect class="mi-beam" x="14" y="0" width="9" height="48" transform="rotate(26 24 24)" fill="url(#' + gBeam + ')"/>' +
          '<!-- Authentic N cut-off diagonal -->' +
          '<path d="M17.5 32.5V16.8h2.6l13.6 19.6" style="stroke:var(--mi-next-fg)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
          '<line x1="30.5" y1="16.8" x2="30.5" y2="27.2" stroke="url(#' + gN + ')" stroke-width="2.5" stroke-linecap="round"/>' +
        '</g>'
      );
    },

    /* Glass Erlenmeyer Flask with wobbling meniscus liquid & rising bubbles */
    flask: function () {
      var clip = uid('flClip');
      var gLiq = uid('flLiq');
      return (
        '<defs>' +
          '<clipPath id="' + clip + '">' +
            '<path d="M19.5 11v9.5l-9.2 15.6c-1.1 1.9.2 4.3 2.5 4.3h22.4c2.3 0 3.6-2.4 2.5-4.3L28.5 20.5V11z"/>' +
          '</clipPath>' +
          '<linearGradient id="' + gLiq + '" x1="24" y1="25" x2="24" y2="41" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-flask-liq);stop-opacity:0.88"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-flask-liq-2);stop-opacity:0.65"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<g clip-path="url(#' + clip + ')">' +
          '<!-- Wobbling liquid body -->' +
          '<path class="mi-liq" d="M4 28.5c4-2.2 8 2.2 12 0s8-2.2 12 0 8 2.2 12 0 6-1.5 8 0v14H4z" fill="url(#' + gLiq + ')"/>' +
          '<!-- Rising bubbles -->' +
          '<circle class="mi-b1" cx="20.5" cy="34" r="1.9" style="fill:#f4f6fa;fill-opacity:0.78"/>' +
          '<circle class="mi-b2" cx="26.5" cy="35.5" r="1.4" style="fill:#f4f6fa;fill-opacity:0.72"/>' +
          '<circle class="mi-b3" cx="23.5" cy="37" r="1.2" style="fill:var(--mi-gold-bright)"/>' +
          '<circle class="mi-b4" cx="17.8" cy="37.2" r="1.1" style="fill:#f4f6fa;fill-opacity:0.65"/>' +
        '</g>' +
        '<!-- Glass conical outline & rim -->' +
        '<path d="M19.5 11v9.5l-9.2 15.6c-1.1 1.9.2 4.3 2.5 4.3h22.4c2.3 0 3.6-2.4 2.5-4.3L28.5 20.5V11" style="stroke:var(--mi-ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<line x1="16.5" y1="10.5" x2="31.5" y2="10.5" style="stroke:var(--mi-gold)" stroke-width="2.1" stroke-linecap="round"/>' +
        '<!-- Specular highlight -->' +
        '<path d="M18 26.5l-4.2 7.2" style="stroke:var(--mi-ink);stroke-opacity:0.35" stroke-width="1.3" stroke-linecap="round"/>'
      );
    },

    /* Stacked 3-cylinder MySQL/SQL DB with vertical query scan ring & LEDs */
    sql: function () {
      var clip = uid('sqlClip');
      return (
        '<defs>' +
          '<clipPath id="' + clip + '"><rect x="7" y="8" width="34" height="32" rx="4"/></clipPath>' +
        '</defs>' +
        '<!-- Bottom tier -->' +
        '<path d="M10.5 28v6.2c0 2.7 6 4.8 13.5 4.8s13.5-2.1 13.5-4.8V28" style="fill:var(--mi-subtle-fill);stroke:var(--mi-ink)" stroke-width="1.65" stroke-linecap="round"/>' +
        '<!-- Middle tier -->' +
        '<path d="M10.5 20.4v7.6c0 2.7 6 4.8 13.5 4.8s13.5-2.1 13.5-4.8v-7.6" style="fill:var(--mi-subtle-fill);stroke:var(--mi-ink)" stroke-width="1.65" stroke-linecap="round"/>' +
        '<!-- Top cylinder -->' +
        '<path d="M10.5 12.8v7.6c0 2.7 6 4.8 13.5 4.8s13.5-2.1 13.5-4.8v-7.6" style="fill:var(--mi-subtle-fill);stroke:var(--mi-ink)" stroke-width="1.65" stroke-linecap="round"/>' +
        '<ellipse cx="24" cy="12.8" rx="13.5" ry="4.6" style="fill:var(--mi-verdigris);fill-opacity:0.2;stroke:var(--mi-verdigris)" stroke-width="1.65"/>' +
        '<!-- Vertical query scan ring -->' +
        '<g clip-path="url(#' + clip + ')">' +
          '<ellipse class="mi-scan-ring" cx="24" cy="24" rx="14.5" ry="4.2" style="stroke:var(--mi-gold-bright)" stroke-width="1.9" fill="none"/>' +
        '</g>' +
        '<!-- Blinking ledger LEDs -->' +
        '<circle class="mi-led-1" cx="15.5" cy="21" r="1.25" style="fill:var(--mi-verdigris)"/>' +
        '<circle class="mi-led-2" cx="15.5" cy="28.6" r="1.25" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-led-3" cx="15.5" cy="36" r="1.25" style="fill:var(--mi-verdigris)"/>'
      );
    },

    /* Authentic hexagonal Node.js emblem with pulsing circuit corner vertices */
    nodejs: function () {
      return (
        '<!-- Outer hex shell -->' +
        '<polygon points="24,6.5 39.2,15.2 39.2,32.8 24,41.5 8.8,32.8 8.8,15.2" style="fill:var(--mi-node);fill-opacity:0.13;stroke:var(--mi-node)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<!-- Inner circuit trace -->' +
        '<polygon points="24,13 33.4,18.4 33.4,29.6 24,35 14.6,29.6 14.6,18.4" style="stroke:var(--mi-gold);stroke-opacity:0.45" stroke-width="1.1" stroke-dasharray="3 2.5" fill="none"/>' +
        '<!-- Breathing JS core emblem -->' +
        '<g class="mi-hex-core">' +
          '<polygon points="24,18.2 29,21.1 29,26.9 24,29.8 19,26.9 19,21.1" style="fill:var(--mi-node);fill-opacity:0.35;stroke:var(--mi-node)" stroke-width="1.3"/>' +
          '<circle cx="24" cy="24" r="2.2" style="fill:var(--mi-gold-bright)"/>' +
        '</g>' +
        '<!-- 6 pulsing circuit vertices -->' +
        '<circle class="mi-v1" cx="24" cy="6.5" r="2.1" style="fill:var(--mi-verdigris)"/>' +
        '<circle class="mi-v2" cx="39.2" cy="15.2" r="2.1" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-v3" cx="39.2" cy="32.8" r="2.1" style="fill:var(--mi-node)"/>' +
        '<circle class="mi-v4" cx="24" cy="41.5" r="2.1" style="fill:var(--mi-verdigris)"/>' +
        '<circle class="mi-v5" cx="8.8" cy="32.8" r="2.1" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-v6" cx="8.8" cy="15.2" r="2.1" style="fill:var(--mi-node)"/>'
      );
    },

    /* Animated Git branching commit graph with traveling commit packets */
    git: function () {
      var pMain = uid('gtM');
      var pBranch = uid('gtB');
      var dMain = 'M 15 39 L 15 9';
      var dBranch = 'M 15 33 C 15 26 33 27 33 17';
      return (
        '<defs>' +
          '<path id="' + pMain + '" d="' + dMain + '"/>' +
          '<path id="' + pBranch + '" d="' + dBranch + '"/>' +
        '</defs>' +
        '<!-- Main trunk & feature branch -->' +
        '<path d="' + dMain + '" style="stroke:var(--mi-ink);stroke-opacity:0.55" stroke-width="2" stroke-linecap="round" fill="none"/>' +
        '<path d="' + dBranch + '" style="stroke:var(--mi-git)" stroke-width="2" stroke-linecap="round" fill="none"/>' +
        '<!-- Traveling commit packets -->' +
        '<circle r="2.1" style="fill:var(--mi-verdigris)">' +
          '<animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#' + pMain + '"/></animateMotion>' +
        '</circle>' +
        '<circle r="2.2" style="fill:var(--mi-gold-bright)">' +
          '<animateMotion dur="2.4s" begin="-0.9s" repeatCount="indefinite"><mpath href="#' + pBranch + '"/></animateMotion>' +
        '</circle>' +
        '<!-- Ping halos on key nodes -->' +
        '<circle class="mi-ping" cx="15" cy="9" r="3.4" style="stroke:var(--mi-verdigris)" stroke-width="1.3" fill="none"/>' +
        '<circle class="mi-ping mi-ping-2" cx="33" cy="17" r="3.4" style="stroke:var(--mi-git)" stroke-width="1.3" fill="none"/>' +
        '<!-- Commit nodes -->' +
        '<circle cx="15" cy="39" r="3.4" style="fill:var(--mi-glass);stroke:var(--mi-ink)" stroke-width="1.8"/>' +
        '<circle cx="15" cy="9" r="3.4" style="fill:var(--mi-verdigris);stroke:var(--mi-glass)" stroke-width="1.2"/>' +
        '<circle cx="33" cy="17" r="3.4" style="fill:var(--mi-git);stroke:var(--mi-glass)" stroke-width="1.2"/>'
      );
    },

    /* 3-layer Neural Network diagram with cascading firing synapse pulses */
    ml: function () {
      return (
        '<!-- Synapse links (L1 -> L2) -->' +
        '<g style="stroke:var(--mi-ink);stroke-opacity:0.2" stroke-width="1">' +
          '<line x1="10" y1="13" x2="24" y2="9"/><line x1="10" y1="13" x2="24" y2="19"/><line x1="10" y1="13" x2="24" y2="29"/>' +
          '<line x1="10" y1="24" x2="24" y2="19"/><line x1="10" y1="24" x2="24" y2="29"/><line x1="10" y1="24" x2="24" y2="9"/>' +
          '<line x1="10" y1="35" x2="24" y2="29"/><line x1="10" y1="35" x2="24" y2="39"/><line x1="10" y1="35" x2="24" y2="19"/>' +
          '<!-- L2 -> L3 -->' +
          '<line x1="24" y1="9" x2="38" y2="18"/><line x1="24" y1="19" x2="38" y2="18"/>' +
          '<line x1="24" y1="29" x2="38" y2="30"/><line x1="24" y1="39" x2="38" y2="30"/>' +
          '<line x1="24" y1="19" x2="38" y2="30"/><line x1="24" y1="29" x2="38" y2="18"/>' +
        '</g>' +
        '<!-- Animated firing synapse beams -->' +
        '<g stroke-width="1.45" stroke-linecap="round">' +
          '<line class="mi-syn" x1="10" y1="13" x2="24" y2="19" style="stroke:var(--mi-verdigris)"/>' +
          '<line class="mi-syn mi-syn-2" x1="10" y1="24" x2="24" y2="29" style="stroke:var(--mi-gold)"/>' +
          '<line class="mi-syn" x1="10" y1="35" x2="24" y2="19" style="stroke:var(--mi-verdigris)"/>' +
          '<line class="mi-syn mi-syn-2" x1="24" y1="19" x2="38" y2="18" style="stroke:var(--mi-gold-bright)"/>' +
          '<line class="mi-syn" x1="24" y1="29" x2="38" y2="30" style="stroke:var(--mi-verdigris)"/>' +
        '</g>' +
        '<!-- Input layer -->' +
        '<circle class="mi-n1" cx="10" cy="13" r="2.7" style="fill:var(--mi-verdigris)"/>' +
        '<circle class="mi-n1" cx="10" cy="24" r="2.7" style="fill:var(--mi-verdigris)"/>' +
        '<circle class="mi-n1" cx="10" cy="35" r="2.7" style="fill:var(--mi-verdigris)"/>' +
        '<!-- Hidden layer -->' +
        '<circle class="mi-n2" cx="24" cy="9" r="2.5" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-n2" cx="24" cy="19" r="2.8" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-n2" cx="24" cy="29" r="2.8" style="fill:var(--mi-gold)"/>' +
        '<circle class="mi-n2" cx="24" cy="39" r="2.5" style="fill:var(--mi-gold)"/>' +
        '<!-- Output layer -->' +
        '<circle class="mi-n3" cx="38" cy="18" r="3.1" style="fill:var(--mi-vermilion)"/>' +
        '<circle class="mi-n3" cx="38" cy="30" r="3.1" style="fill:var(--mi-verdigris)"/>'
      );
    },

    /* Bonus: Tailwind CSS flowing aerodynamic ribbons (for project chips) */
    tailwind: function () {
      var gTw = uid('twG');
      return (
        '<defs>' +
          '<linearGradient id="' + gTw + '" x1="8" y1="14" x2="40" y2="34" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" style="stop-color:var(--mi-verdigris)"/>' +
            '<stop offset="100%" style="stop-color:var(--mi-gold)"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path class="mi-tw-top" d="M16 19.5c1.5-4.3 4.4-6.5 8.6-6.5 5.4 0 6.1 4.2 8.8 4.9 1.9.5 3.6-.3 5.1-2.4-1.5 4.3-4.4 6.5-8.6 6.5-5.4 0-6.1-4.2-8.8-4.9-1.9-.5-3.6.3-5.1 2.4z" fill="url(#' + gTw + ')"/>' +
        '<path class="mi-tw-bot" d="M9.5 30.2c1.5-4.3 4.4-6.5 8.6-6.5 5.4 0 6.1 4.2 8.8 4.9 1.9.5 3.6-.3 5.1-2.4-1.5 4.3-4.4 6.5-8.6 6.5-5.4 0-6.1-4.2-8.8-4.9-1.9-.5-3.6.3-5.1 2.4z" fill="url(#' + gTw + ')" fill-opacity="0.88"/>'
      );
    }
  };

  function tech(name, size) {
    injectStyles();
    var slug = normalize(name);
    var builder = TECH_BUILDERS[slug] || TECH_BUILDERS.javascript;
    return wrapTech(slug, size || 28, builder());
  }

  function chip(name, size) {
    injectStyles();
    return (
      '<span class="mi-icon-inline mi-wrap" data-tech="' + normalize(name) + '">' +
      tech(name, size || 14) +
      '</span>'
    );
  }

  function heroBadge(name, size) {
    injectStyles();
    var label = String(name || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var slug = normalize(name);
    return (
      '<span class="mi-hero-badge mi-wrap" data-tech="' + slug + '">' +
      tech(slug, size || 16) +
      '<span>' + label + '</span>' +
      '</span>'
    );
  }

  /* --------------------------------------------------------------------------
   * 4. HIGH-CRAFT ANIMATED PROJECT ARTWORKS (viewBox="0 0 640 400")
   * ------------------------------------------------------------------------ */
  var PROJECT_ARTS = {
    /* Hospital Management System — Precision Clinical Telemetry Console */
    hms: function () {
      var pGrid = uid('hmsGrid');
      var gEcg = uid('hmsEcg');
      var gGlow = uid('hmsGlow');
      var gBeam = uid('hmsBeam');
      var clip = uid('hmsClip');
      var pEcg = uid('hmsPath');
      var ecgD = 'M 118 258 L 188 258 L 204 258 L 216 238 L 228 258 L 244 258 L 256 272 L 270 200 L 288 292 L 306 232 L 320 258 L 386 258 L 402 258 L 414 236 L 428 278 L 444 208 L 460 282 L 474 258 L 522 258';
      return (
        '<svg class="mi-art mi-art-hms" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<pattern id="' + pGrid + '" width="32" height="32" patternUnits="userSpaceOnUse">' +
              '<path d="M 32 0 L 0 0 0 32" fill="none" style="stroke:var(--mi-grid-line)" stroke-width="1"/>' +
            '</pattern>' +
            '<radialGradient id="' + gGlow + '" cx="50%" cy="48%" r="54%">' +
              '<stop offset="0%" style="stop-color:var(--mi-verdigris);stop-opacity:0.18"/>' +
              '<stop offset="55%" style="stop-color:var(--mi-gold);stop-opacity:0.06"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-verdigris);stop-opacity:0"/>' +
            '</radialGradient>' +
            '<linearGradient id="' + gEcg + '" x1="118" y1="258" x2="522" y2="258" gradientUnits="userSpaceOnUse">' +
              '<stop offset="0%" style="stop-color:var(--mi-gold);stop-opacity:0.55"/>' +
              '<stop offset="48%" style="stop-color:var(--mi-verdigris)"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-gold-bright)"/>' +
            '</linearGradient>' +
            '<linearGradient id="' + gBeam + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" style="stop-color:var(--mi-verdigris);stop-opacity:0"/>' +
              '<stop offset="50%" style="stop-color:var(--mi-verdigris);stop-opacity:0.16"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-verdigris);stop-opacity:0"/>' +
            '</linearGradient>' +
            '<clipPath id="' + clip + '"><rect x="88" y="62" width="464" height="276" rx="18"/></clipPath>' +
            '<path id="' + pEcg + '" d="' + ecgD + '"/>' +
          '</defs>' +
          '<rect width="640" height="400" fill="url(#' + pGrid + ')"/>' +
          '<ellipse cx="320" cy="200" rx="286" ry="182" fill="url(#' + gGlow + ')"/>' +
          '<!-- Ambient diagnostic radar ping -->' +
          '<circle class="mi-radar-ring" cx="536" cy="94" r="14" style="stroke:var(--mi-verdigris)" stroke-width="1.2" fill="none"/>' +
          '<circle class="mi-radar-ring mi-radar-ring-2" cx="536" cy="94" r="14" style="stroke:var(--mi-gold)" stroke-width="1.1" fill="none"/>' +
          '<circle cx="536" cy="94" r="2.8" style="fill:var(--mi-verdigris)"/>' +
          '<!-- Main floating clinical console -->' +
          '<g class="mi-float-card">' +
            '<rect x="88" y="62" width="464" height="276" rx="18" style="fill:var(--mi-panel);stroke:var(--mi-panel-stroke)" stroke-width="1.25"/>' +
            '<!-- Machined corner calibration brackets -->' +
            '<path d="M98 78v-6h6M536 72h6v6M98 322v6h6M536 328h6v-6" fill="none" style="stroke:var(--mi-gold);stroke-opacity:0.65" stroke-width="1.3" stroke-linecap="round"/>' +
            '<!-- Top specular bezel sheen -->' +
            '<line x1="120" y1="63" x2="520" y2="63" style="stroke:var(--mi-ink);stroke-opacity:0.16" stroke-width="1"/>' +
            '<!-- SQL scanning horizontal beam -->' +
            '<g clip-path="url(#' + clip + ')">' +
              '<rect class="mi-sql-beam" x="88" y="170" width="464" height="34" fill="url(#' + gBeam + ')"/>' +
            '</g>' +
            '<!-- Console Header -->' +
            '<circle cx="118" cy="92" r="4" style="fill:var(--mi-vermilion)"/>' +
            '<circle cx="133" cy="92" r="4" style="fill:var(--mi-gold)"/>' +
            '<circle cx="148" cy="92" r="4" style="fill:var(--mi-verdigris)"/>' +
            '<text x="168" y="96" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1.6" style="fill:var(--mi-muted)">CLINICAL TELEMETRY · SQL LIVE</text>' +
            '<!-- Vital-cross emblem -->' +
            '<g class="mi-cross-pulse" transform="translate(502 81)">' +
              '<rect x="0" y="0" width="22" height="22" rx="6" style="fill:var(--mi-verdigris);fill-opacity:0.14;stroke:var(--mi-verdigris)" stroke-width="1"/>' +
              '<path d="M11 6v10M6 11h10" style="stroke:var(--mi-verdigris)" stroke-width="2" stroke-linecap="round"/>' +
            '</g>' +
            '<line x1="112" y1="114" x2="528" y2="114" style="stroke:var(--mi-subtle-stroke)" stroke-width="1"/>' +
            '<!-- 3 KPI Hardware Cards -->' +
            '<rect x="112" y="128" width="130" height="68" rx="11" style="fill:var(--mi-subtle-fill);stroke:var(--mi-subtle-stroke)" stroke-width="1"/>' +
            '<text x="128" y="150" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.5" style="fill:var(--mi-muted)">PATIENTS</text>' +
            '<text x="128" y="178" font-family="Space Grotesk, sans-serif" font-size="24" font-weight="600" style="fill:var(--mi-ink)">1,284</text>' +
            '<circle class="mi-led" cx="222" cy="146" r="2.8" style="fill:var(--mi-verdigris)"/>' +
            '<rect x="255" y="128" width="130" height="68" rx="11" style="fill:var(--mi-subtle-fill);stroke:var(--mi-panel-stroke-soft)" stroke-width="1"/>' +
            '<text x="271" y="150" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.5" style="fill:var(--mi-muted)">DOCTORS</text>' +
            '<text x="271" y="178" font-family="Space Grotesk, sans-serif" font-size="24" font-weight="600" style="fill:var(--mi-verdigris)">42</text>' +
            '<circle class="mi-led mi-led-2" cx="365" cy="146" r="2.8" style="fill:var(--mi-gold)"/>' +
            '<rect x="398" y="128" width="130" height="68" rx="11" style="fill:var(--mi-subtle-fill);stroke:var(--mi-panel-stroke)" stroke-width="1"/>' +
            '<text x="414" y="150" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.5" style="fill:var(--mi-muted)">WARD STATUS</text>' +
            '<!-- Animated bed occupancy bars -->' +
            '<rect x="414" y="162" width="96" height="5" rx="2.5" style="fill:var(--mi-subtle-stroke)"/>' +
            '<rect class="mi-bed-bar" x="414" y="162" width="76" height="5" rx="2.5" style="fill:var(--mi-gold)"/>' +
            '<rect x="414" y="173" width="96" height="5" rx="2.5" style="fill:var(--mi-subtle-stroke)"/>' +
            '<rect class="mi-bed-bar mi-bed-bar-2" x="414" y="173" width="58" height="5" rx="2.5" style="fill:var(--mi-verdigris)"/>' +
            '<rect x="414" y="184" width="96" height="5" rx="2.5" style="fill:var(--mi-subtle-stroke)"/>' +
            '<rect class="mi-bed-bar mi-bed-bar-3" x="414" y="184" width="84" height="5" rx="2.5" style="fill:var(--mi-vermilion)"/>' +
            '<!-- Calibrated ECG telemetry bay -->' +
            '<rect x="112" y="208" width="416" height="88" rx="10" style="fill:var(--mi-glass-soft);stroke:var(--mi-subtle-stroke)" stroke-width="0.9"/>' +
            '<line x1="120" y1="232" x2="520" y2="232" style="stroke:var(--mi-grid-line)" stroke-width="1" stroke-dasharray="2 6"/>' +
            '<line x1="120" y1="258" x2="520" y2="258" style="stroke:var(--mi-subtle-stroke);stroke-opacity:0.45" stroke-width="1"/>' +
            '<line x1="120" y1="282" x2="520" y2="282" style="stroke:var(--mi-grid-line)" stroke-width="1" stroke-dasharray="2 6"/>' +
            '<path d="' + ecgD + '" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path class="mi-ecg-live" d="' + ecgD + '" fill="none" stroke="url(#' + gEcg + ')" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<!-- Traveling vital pulse dot + halo -->' +
            '<circle r="8" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.55" stroke-width="1.2">' +
              '<animateMotion dur="3.8s" repeatCount="indefinite"><mpath href="#' + pEcg + '"/></animateMotion>' +
            '</circle>' +
            '<circle r="3.8" style="fill:var(--mi-gold-bright)">' +
              '<animateMotion dur="3.8s" repeatCount="indefinite"><mpath href="#' + pEcg + '"/></animateMotion>' +
            '</circle>' +
            '<!-- Footer bar -->' +
            '<text x="118" y="318" font-family="JetBrains Mono, monospace" font-size="8.6" letter-spacing="1.2" style="fill:var(--mi-muted)">3NF SQL SCHEMA</text>' +
            '<text x="320" y="318" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.6" letter-spacing="1.2" style="fill:var(--mi-muted)">LEAD II · 25MM/S</text>' +
            '<text x="522" y="318" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.6" letter-spacing="1.2" style="fill:var(--mi-gold)">72 BPM · SYNC</text>' +
          '</g>' +
        '</svg>'
      );
    },

    /* AI Student Assistant Chatbot — Precision Neural Acoustic Core & Live UI */
    chatbot: function () {
      var pGrid = uid('cbGrid');
      var gOrb = uid('cbOrb');
      var pEll = uid('cbEll');
      var pSynA = uid('cbSA');
      var pSynB = uid('cbSB');
      var dEll = 'M 155 200 A 165 56 0 1 0 485 200 A 165 56 0 1 0 155 200 Z';
      var dSynA = 'M 222 128 Q 260 154 278 176';
      var dSynB = 'M 420 272 Q 382 246 360 224';
      return (
        '<svg class="mi-art mi-art-chatbot" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<pattern id="' + pGrid + '" width="32" height="32" patternUnits="userSpaceOnUse">' +
              '<path d="M 32 0 L 0 0 0 32" fill="none" style="stroke:var(--mi-grid-line)" stroke-width="1"/>' +
            '</pattern>' +
            '<radialGradient id="' + gOrb + '" cx="50%" cy="50%" r="50%">' +
              '<stop offset="0%" style="stop-color:var(--mi-verdigris);stop-opacity:0.28"/>' +
              '<stop offset="48%" style="stop-color:var(--mi-gold);stop-opacity:0.12"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-gold);stop-opacity:0"/>' +
            '</radialGradient>' +
            '<path id="' + pEll + '" d="' + dEll + '"/>' +
            '<path id="' + pSynA + '" d="' + dSynA + '"/>' +
            '<path id="' + pSynB + '" d="' + dSynB + '"/>' +
          '</defs>' +
          '<rect width="640" height="400" fill="url(#' + pGrid + ')"/>' +
          '<circle class="mi-core-glow" cx="320" cy="200" r="168" fill="url(#' + gOrb + ')"/>' +
          '<!-- Precision axis datum hairlines -->' +
          '<line x1="94" y1="200" x2="546" y2="200" style="stroke:var(--mi-subtle-stroke);stroke-opacity:0.45" stroke-width="0.9" stroke-dasharray="3 7"/>' +
          '<line x1="320" y1="48" x2="320" y2="352" style="stroke:var(--mi-subtle-stroke);stroke-opacity:0.45" stroke-width="0.9" stroke-dasharray="3 7"/>' +
          '<!-- Synapse signal conduits -->' +
          '<path d="' + dSynA + '" style="stroke:var(--mi-gold);stroke-opacity:0.38" stroke-width="1.2" stroke-dasharray="4 5" fill="none"/>' +
          '<path d="' + dSynB + '" style="stroke:var(--mi-verdigris);stroke-opacity:0.4" stroke-width="1.2" stroke-dasharray="4 5" fill="none"/>' +
          '<circle r="3" style="fill:var(--mi-gold-bright)"><animateMotion dur="2.8s" repeatCount="indefinite"><mpath href="#' + pSynA + '"/></animateMotion></circle>' +
          '<circle r="3" style="fill:var(--mi-verdigris)"><animateMotion dur="2.6s" begin="-1.2s" repeatCount="indefinite"><mpath href="#' + pSynB + '"/></animateMotion></circle>' +
          '<!-- Outer counter-rotating precision telemetry rings -->' +
          '<g class="mi-ring-cw">' +
            '<circle cx="320" cy="200" r="132" fill="none" style="stroke:var(--mi-gold);stroke-opacity:0.36" stroke-width="1.2" stroke-dasharray="8 10"/>' +
            '<circle cx="320" cy="200" r="121" fill="none" style="stroke:var(--mi-subtle-stroke);stroke-opacity:0.65" stroke-width="1" stroke-dasharray="1 11"/>' +
            '<circle cx="452" cy="200" r="3.8" style="fill:var(--mi-gold)"/>' +
          '</g>' +
          '<g class="mi-ring-ccw">' +
            '<circle cx="320" cy="200" r="96" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.44" stroke-width="1.25" stroke-dasharray="4 7"/>' +
            '<circle cx="320" cy="104" r="3.4" style="fill:var(--mi-verdigris)"/>' +
          '</g>' +
          '<!-- Tilted elliptical signal path with traveling packets -->' +
          '<g transform="rotate(-14 320 200)">' +
            '<ellipse cx="320" cy="200" rx="165" ry="56" fill="none" style="stroke:var(--mi-subtle-stroke)" stroke-width="1.15"/>' +
            '<circle r="4.2" style="fill:var(--mi-verdigris)">' +
              '<animateMotion dur="6.8s" repeatCount="indefinite"><mpath href="#' + pEll + '"/></animateMotion>' +
            '</circle>' +
            '<circle r="3" style="fill:var(--mi-gold-bright)">' +
              '<animateMotion dur="6.8s" begin="-3.4s" repeatCount="indefinite"><mpath href="#' + pEll + '"/></animateMotion>' +
            '</circle>' +
          '</g>' +
          '<!-- Machined neural acoustic housing with live voice-wave equalizer -->' +
          '<circle cx="320" cy="200" r="56" style="fill:var(--mi-panel);stroke:var(--mi-panel-stroke)" stroke-width="1.5"/>' +
          '<circle cx="320" cy="200" r="46" style="fill:none;stroke:var(--mi-verdigris);stroke-opacity:0.3" stroke-width="1"/>' +
          '<g stroke-linecap="round">' +
            '<line class="mi-eq mi-eq-1" x1="295" y1="184" x2="295" y2="216" style="stroke:var(--mi-gold)" stroke-width="3.6"/>' +
            '<line class="mi-eq mi-eq-2" x1="305" y1="176" x2="305" y2="224" style="stroke:var(--mi-verdigris)" stroke-width="3.6"/>' +
            '<line class="mi-eq mi-eq-3" x1="315" y1="170" x2="315" y2="230" style="stroke:var(--mi-ink)" stroke-width="3.6"/>' +
            '<line class="mi-eq mi-eq-4" x1="325" y1="178" x2="325" y2="222" style="stroke:var(--mi-verdigris)" stroke-width="3.6"/>' +
            '<line class="mi-eq mi-eq-5" x1="335" y1="173" x2="335" y2="227" style="stroke:var(--mi-gold)" stroke-width="3.6"/>' +
            '<line class="mi-eq mi-eq-6" x1="345" y1="186" x2="345" y2="214" style="stroke:var(--mi-vermilion)" stroke-width="3.6"/>' +
          '</g>' +
          '<!-- Centered NLP core status readout -->' +
          '<text x="320" y="54" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.8" style="fill:var(--mi-muted)">NLP CORE · LIVE INFERENCE</text>' +
          '<!-- Floating User Prompt Bubble (safe bounds: x=94..280) -->' +
          '<g class="mi-bubble-a">' +
            '<rect x="94" y="84" width="186" height="44" rx="22" style="fill:var(--mi-panel);stroke:var(--mi-subtle-stroke)" stroke-width="1.2"/>' +
            '<circle cx="114" cy="106" r="3" style="fill:var(--mi-gold)"/>' +
            '<text x="125" y="110" font-family="JetBrains Mono, monospace" font-size="11.2" style="fill:var(--mi-ink)">"Course schedule?"</text>' +
          '</g>' +
          '<!-- Floating AI Intent Bubble w/ live typing dots (safe bounds: x=336..548) -->' +
          '<g class="mi-bubble-b">' +
            '<rect x="336" y="272" width="212" height="48" rx="22" style="fill:var(--mi-panel);stroke:var(--mi-panel-stroke)" stroke-width="1.2"/>' +
            '<circle class="mi-tdot" cx="358" cy="296" r="3" style="fill:var(--mi-verdigris)"/>' +
            '<circle class="mi-tdot mi-tdot-2" cx="369" cy="296" r="3" style="fill:var(--mi-gold)"/>' +
            '<circle class="mi-tdot mi-tdot-3" cx="380" cy="296" r="3" style="fill:var(--mi-verdigris)"/>' +
            '<text x="394" y="300" font-family="JetBrains Mono, monospace" font-size="11" style="fill:var(--mi-verdigris)">Intent: 96% match</text>' +
          '</g>' +
        '</svg>'
      );
    },

    /* Personal Portfolio — Isometric Optical Planes & Kinetic Harmonic Signal Wave */
    portfolio: function () {
      var pGrid = uid('pfGrid');
      var gPlane = uid('pfPl');
      var gSweep = uid('pfSw');
      var gWave = uid('pfWv');
      var clipTop = uid('pfClip');
      var pOrb = uid('pfOrb');
      var dOrb = 'M 134 198 A 186 82 0 1 0 506 198 A 186 82 0 1 0 134 198 Z';
      var waveD = 'M -120 0 Q -96 -14 -72 0 T -24 0 T 24 0 T 72 0 T 120 0 T 168 0 T 216 0 T 264 0 T 312 0 T 360 0 T 408 0';
      return (
        '<svg class="mi-art mi-art-portfolio" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<pattern id="' + pGrid + '" width="32" height="32" patternUnits="userSpaceOnUse">' +
              '<path d="M 32 0 L 0 0 0 32" fill="none" style="stroke:var(--mi-grid-line)" stroke-width="1"/>' +
            '</pattern>' +
            '<linearGradient id="' + gPlane + '" x1="128" y1="80" x2="512" y2="270" gradientUnits="userSpaceOnUse">' +
              '<stop offset="0%" style="stop-color:var(--mi-gold);stop-opacity:0.24"/>' +
              '<stop offset="55%" style="stop-color:var(--mi-verdigris);stop-opacity:0.18"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-glass-soft)"/>' +
            '</linearGradient>' +
            '<linearGradient id="' + gSweep + '" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" style="stop-color:var(--mi-verdigris);stop-opacity:0"/>' +
              '<stop offset="48%" style="stop-color:var(--mi-gold-bright);stop-opacity:0.46"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-verdigris);stop-opacity:0"/>' +
            '</linearGradient>' +
            '<linearGradient id="' + gWave + '" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" style="stop-color:var(--mi-gold)"/>' +
              '<stop offset="50%" style="stop-color:var(--mi-verdigris)"/>' +
              '<stop offset="100%" style="stop-color:var(--mi-gold)"/>' +
            '</linearGradient>' +
            '<clipPath id="' + clipTop + '"><polygon points="320,66 510,152 320,238 130,152"/></clipPath>' +
            '<path id="' + pOrb + '" d="' + dOrb + '"/>' +
          '</defs>' +
          '<rect width="640" height="400" fill="url(#' + pGrid + ')"/>' +
          '<!-- Precision optical calibration reticle -->' +
          '<g class="mi-reticle-spin">' +
            '<circle cx="540" cy="88" r="24" fill="none" style="stroke:var(--mi-subtle-stroke)" stroke-width="1" stroke-dasharray="3 5"/>' +
            '<circle cx="540" cy="88" r="10" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.45" stroke-width="0.9"/>' +
            '<line x1="540" y1="56" x2="540" y2="120" style="stroke:var(--mi-gold);stroke-opacity:0.35" stroke-width="0.9"/>' +
            '<line x1="508" y1="88" x2="572" y2="88" style="stroke:var(--mi-gold);stroke-opacity:0.35" stroke-width="0.9"/>' +
          '</g>' +
          '<text x="98" y="64" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.8" style="fill:var(--mi-muted)">ISO · 2.5D · 60FPS</text>' +
          '<!-- Bottom isometric hardware base plane -->' +
          '<g class="mi-plane-3">' +
            '<polygon points="320,174 510,260 320,346 130,260" style="fill:var(--mi-panel);stroke:var(--mi-subtle-stroke)" stroke-width="1.2"/>' +
            '<text x="320" y="294" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.2" letter-spacing="2.2" style="fill:var(--mi-gold)">UI · MOTION · VFX</text>' +
          '</g>' +
          '<!-- Middle isometric refractive signal plane -->' +
          '<g class="mi-plane-2">' +
            '<polygon points="320,120 510,206 320,292 130,206" fill="url(#' + gPlane + ')" style="stroke:var(--mi-panel-stroke-soft)" stroke-width="1.3"/>' +
            '<line x1="225" y1="163" x2="415" y2="249" style="stroke:var(--mi-verdigris);stroke-opacity:0.22" stroke-width="0.9"/>' +
            '<line x1="415" y1="163" x2="225" y2="249" style="stroke:var(--mi-gold);stroke-opacity:0.22" stroke-width="0.9"/>' +
          '</g>' +
          '<!-- Top isometric hero plane: kinetic harmonic signal wave & light-beam telemetry sweep -->' +
          '<g class="mi-plane-1">' +
            '<polygon points="320,66 510,152 320,238 130,152" style="fill:var(--mi-glass-top);stroke:var(--mi-panel-stroke)" stroke-width="1.5"/>' +
            '<g clip-path="url(#' + clipTop + ')">' +
              '<!-- Internal harmonic reference lines -->' +
              '<line x1="120" y1="138" x2="520" y2="138" style="stroke:var(--mi-grid-line)" stroke-width="1"/>' +
              '<line x1="120" y1="152" x2="520" y2="152" style="stroke:var(--mi-subtle-stroke);stroke-opacity:0.5" stroke-width="1" stroke-dasharray="3 6"/>' +
              '<line x1="120" y1="168" x2="520" y2="168" style="stroke:var(--mi-grid-line)" stroke-width="1"/>' +
              '<!-- Kinetic harmonic carrier & phase-shifted waves -->' +
              '<g transform="translate(180 152)">' +
                '<path class="mi-signal-line" d="' + waveD + '" fill="none" stroke="url(#' + gWave + ')" stroke-width="2.2" stroke-linecap="round"/>' +
                '<path class="mi-signal-line-2" transform="translate(0 15)" d="' + waveD + '" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.52" stroke-width="1.45" stroke-linecap="round"/>' +
              '</g>' +
              '<!-- Sweeping optical light-beam plane -->' +
              '<rect class="mi-sweep" x="200" y="30" width="88" height="250" fill="url(#' + gSweep + ')"/>' +
            '</g>' +
            '<!-- Corner precision anchor pins -->' +
            '<circle cx="320" cy="66" r="2.6" style="fill:var(--mi-gold-bright)"/>' +
            '<circle cx="510" cy="152" r="2.6" style="fill:var(--mi-verdigris)"/>' +
            '<circle cx="320" cy="238" r="2.6" style="fill:var(--mi-gold)"/>' +
            '<circle cx="130" cy="152" r="2.6" style="fill:var(--mi-verdigris)"/>' +
          '</g>' +
          '<!-- Vertical datum axis connecting all optical planes -->' +
          '<line x1="320" y1="66" x2="320" y2="346" style="stroke:var(--mi-gold);stroke-opacity:0.3" stroke-width="1" stroke-dasharray="4 6"/>' +
          '<!-- Orbiting telemetry cursor beacon -->' +
          '<g>' +
            '<circle r="4.4" style="fill:var(--mi-gold-bright)">' +
              '<animateMotion dur="9s" repeatCount="indefinite"><mpath href="#' + pOrb + '"/></animateMotion>' +
            '</circle>' +
            '<circle r="10" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.55" stroke-width="1.2">' +
              '<animateMotion dur="9s" repeatCount="indefinite"><mpath href="#' + pOrb + '"/></animateMotion>' +
            '</circle>' +
          '</g>' +
          '<!-- Outer datum markers -->' +
          '<circle cx="112" cy="112" r="2.8" style="fill:var(--mi-verdigris)"/>' +
          '<circle cx="518" cy="316" r="3" style="fill:var(--mi-gold)"/>' +
        '</svg>'
      );
    }
  };

  function projectArt(id) {
    injectStyles();
    var key = String(id || '').trim().toLowerCase();
    var fn = PROJECT_ARTS[key] || PROJECT_ARTS.portfolio;
    return fn();
  }

  /* --------------------------------------------------------------------------
   * 5. ANIMATED PROJECT EMBLEM BADGES (42x42 viewBox)
   * ------------------------------------------------------------------------ */
  var PROJECT_BADGES = {
    hms: function () {
      return (
        '<rect x="2" y="2" width="38" height="38" rx="11" style="fill:var(--mi-glass);stroke:var(--mi-panel-stroke-soft)" stroke-width="1.3"/>' +
        '<g class="mi-pb-cross">' +
          '<path d="M21 9.5v8M17 13.5h8" style="stroke:var(--mi-verdigris)" stroke-width="2.1" stroke-linecap="round"/>' +
        '</g>' +
        '<path d="M8 28h7l2.5-4.8 3 8.6 2.8-5.6 1.9 1.8H34" fill="none" style="stroke:var(--mi-verdigris);stroke-opacity:0.22" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path class="mi-ecg-mini" d="M8 28h7l2.5-4.8 3 8.6 2.8-5.6 1.9 1.8H34" fill="none" style="stroke:var(--mi-gold)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      );
    },
    chatbot: function () {
      return (
        '<rect x="2" y="2" width="38" height="38" rx="11" style="fill:var(--mi-glass);stroke:var(--mi-panel-stroke)" stroke-width="1.3"/>' +
        '<g class="mi-pb-ring">' +
          '<circle cx="21" cy="21" r="12.5" fill="none" style="stroke:var(--mi-gold);stroke-opacity:0.42" stroke-width="1.2" stroke-dasharray="5 5"/>' +
          '<circle cx="33.5" cy="21" r="1.9" style="fill:var(--mi-verdigris)"/>' +
        '</g>' +
        '<g stroke-linecap="round">' +
          '<line class="mi-pb-eq" x1="15.5" y1="16.5" x2="15.5" y2="25.5" style="stroke:var(--mi-gold)" stroke-width="2.4"/>' +
          '<line class="mi-pb-eq mi-pb-eq2" x1="21" y1="13.5" x2="21" y2="28.5" style="stroke:var(--mi-verdigris)" stroke-width="2.4"/>' +
          '<line class="mi-pb-eq mi-pb-eq3" x1="26.5" y1="16.5" x2="26.5" y2="25.5" style="stroke:var(--mi-ink)" stroke-width="2.4"/>' +
        '</g>'
      );
    },
    portfolio: function () {
      return (
        '<rect x="2" y="2" width="38" height="38" rx="11" style="fill:var(--mi-glass);stroke:var(--mi-panel-stroke)" stroke-width="1.3"/>' +
        '<g class="mi-pb-l2">' +
          '<polygon points="21,17.5 31.5,22.8 21,28.1 10.5,22.8" style="fill:var(--mi-verdigris);fill-opacity:0.2;stroke:var(--mi-verdigris)" stroke-width="1.3" stroke-linejoin="round"/>' +
        '</g>' +
        '<g class="mi-pb-l1">' +
          '<polygon points="21,11.5 31.5,16.8 21,22.1 10.5,16.8" style="fill:var(--mi-gold);fill-opacity:0.22;stroke:var(--mi-gold)" stroke-width="1.35" stroke-linejoin="round"/>' +
        '</g>' +
        '<g class="mi-pb-orbit">' +
          '<circle cx="21" cy="7.5" r="1.7" style="fill:var(--mi-gold-bright)"/>' +
        '</g>'
      );
    }
  };

  function projectBadge(id, size) {
    injectStyles();
    var key = String(id || '').trim().toLowerCase();
    var safeKey = PROJECT_BADGES[key] ? key : 'portfolio';
    var px = Number(size) || 42;
    return (
      '<svg class="mi-badge-svg mi-pbadge-' + safeKey + '" width="' + px + '" height="' + px + '" ' +
      'viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      PROJECT_BADGES[safeKey]() +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------------------
   * 6. INITIALIZATION & PUBLIC API
   * ------------------------------------------------------------------------ */
  var MotionIcons = {
    tech: tech,
    chip: chip,
    heroBadge: heroBadge,
    projectArt: projectArt,
    projectBadge: projectBadge,
    injectStyles: injectStyles,
    normalize: normalize,
    syncReducedMotion: syncReducedMotion,
    listTech: function () { return Object.keys(TECH_BUILDERS); },
    listProjects: function () { return Object.keys(PROJECT_ARTS); }
  };

  if (typeof document !== 'undefined') {
    injectStyles();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncReducedMotion, { once: true });
    } else {
      syncReducedMotion();
    }
  }

  global.MotionIcons = MotionIcons;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MotionIcons;
  }
})(typeof window !== 'undefined' ? window : globalThis);
