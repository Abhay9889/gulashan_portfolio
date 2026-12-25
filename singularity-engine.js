/**
 * Singularity VFX Engine — Photorealistic Gargantua & Sequential Deep-Cosmos Engine
 *
 * State 1 — Launch Sequence (~4.30s):
 *   Pre-rendered seamless swirling accretion plasma textures, gravitationally lensed
 *   upper/lower Einstein halo sprites, vector-razor photon ring, 540 depth-layered
 *   speed-of-light star streaks with gravitational deflection, exponential plunge zoom,
 *   and clean white-gold singularity reveal into pure obsidian (#030406).
 *
 * State 2 — Sequential Deep-Cosmos Background (one celestial event at a time):
 *   3-layer parallax twinkling starfield (220 stars) with scroll velocity micro-streaks,
 *   cursor gravitational lensing, hairline orbital arcs (light/dark adaptive), click wave
 *   pulses, and a serene one-by-one cycle of celestial phenomena:
 *     1. Ringed Gas Giant Planet
 *     2. Supernova Remnant & Feathered Shockwave
 *     3. Crescent Terrestrial Exoplanet / Ice Moon
 *     4. Binary Star System Flare
 *     5. Luminous Comet / Meteor Transit
 *
 * Public API: window.SingularityEngine
 *   - triggerLaunch()
 *   - skipLaunch()
 *   - setTheme(isLight)
 *   - onScroll(progress, velocity)
 *   - isLaunching()
 *   - pulse(x, y)
 */
(function (global) {
  'use strict';

  if (global.SingularityEngine && global.SingularityEngine.__initialized) {
    return;
  }

  /* -------------------------------------------------------------------------
   * Math & Easing Utilities
   * ---------------------------------------------------------------------- */
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function easeInCubic(t) {
    const u = clamp(t, 0, 1);
    return u * u * u;
  }

  function easeInOutSine(t) {
    return 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
  }

  function easeInExpo(t) {
    const u = clamp(t, 0, 1);
    return u === 0 ? 0 : Math.pow(2, 10 * u - 10);
  }

  function easeOutExpo(t) {
    const u = clamp(t, 0, 1);
    return u === 1 ? 1 : 1 - Math.pow(2, -10 * u);
  }

  function mixRgb(a, b, t) {
    const u = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * u),
      Math.round(a[1] + (b[1] - a[1]) * u),
      Math.round(a[2] + (b[2] - a[2]) * u)
    ];
  }

  function rgba(rgb, alpha) {
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + clamp(alpha, 0, 1).toFixed(4) + ')';
  }

  /* Deterministic fast PRNG for cohesive composition */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Fast smooth periodic hash-free trig noise for offscreen procedural shaders */
  function fbmPeriodic(x, y) {
    let v = 0;
    v += 0.52 * Math.sin(x * 1.7 + y * 1.3 + Math.cos(y * 2.1 - x * 0.9) * 1.2);
    v += 0.28 * Math.sin(x * 3.9 - y * 2.8 + Math.sin(x * 2.6 + y * 3.4) * 1.1);
    v += 0.14 * Math.cos(x * 7.3 + y * 6.1 + Math.sin(x * 4.5 - y * 5.2));
    v += 0.06 * Math.sin(x * 13.7 - y * 11.9);
    return v * 0.5 + 0.5;
  }

  /* -------------------------------------------------------------------------
   * Color Tokens
   * ---------------------------------------------------------------------- */
  const COL = {
    voidDark: [3, 4, 6],
    pearlLight: [245, 246, 248],
    pureWhite: [255, 255, 255],
    iceWhite: [216, 236, 255],
    iceBlue: [130, 194, 255],
    cyanFringe: [104, 218, 255],
    warmWhite: [255, 251, 242],
    champagne: [255, 217, 154],
    solarGold: [242, 184, 102],
    warmGold: [255, 226, 176],
    moltenAmber: [232, 145, 58],
    burntCopper: [122, 41, 16],
    flashIvory: [255, 253, 248],
    // Light mode executive titanium tones
    lightSlate: [74, 86, 104],
    lightSteel: [98, 124, 156],
    lightBronze: [152, 118, 66]
  };

  /* -------------------------------------------------------------------------
   * Timeline Constants (seconds)
   * ---------------------------------------------------------------------- */
  const T_WARP_END = 0.95;
  const T_BH_END = 2.50;
  const T_PLUNGE_END = 3.60;
  const T_FLASH_DISPATCH = 3.63;
  const T_LAUNCH_END = 4.22;
  const AMBIENT_FADE_DURATION = 0.72;

  const DISK_TILT_BASE = -10.5 * DEG;
  const DISK_SQUASH = 0.148;

  /* -------------------------------------------------------------------------
   * Engine State
   * ---------------------------------------------------------------------- */
  let canvas = null;
  let ctx = null;
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let centerX = 640;
  let centerY = 360;
  let maxRadius = 740;
  let minDim = 720;

  let rafId = null;
  let lastTs = 0;
  let clock = 0;
  let reducedMotion = false;
  let motionQuery = null;

  // Theme state (0 = dark obsidian, 1 = light titanium pearl)
  let targetThemeMix = 0;
  let themeMix = 0;

  // Launch sequence state
  let launching = false;
  let launchTime = 0;
  let launchEventFired = false;
  let ambientReveal = 1;
  let flashSkipFade = 0;

  // Scroll & cursor state
  let scrollProgress = 0;
  let smoothScrollProgress = 0;
  let scrollVelocity = 0;
  let smoothScrollVelocity = 0;
  let pointerActive = false;
  let pointerX = 640;
  let pointerY = 360;
  let smoothPointerX = 640;
  let smoothPointerY = 360;

  // Active click pulse rings
  const pulses = [];

  // Particle pools
  const WARP_STAR_COUNT = 540;
  const warpStars = [];

  const AMBIENT_STAR_COUNT = 220;
  const ambientStars = [];

  const PLUNGE_STREAK_COUNT = 120;
  const plungeStreaks = [];

  // Sequential deep-cosmos event cycle (strictly one active at a time)
  const EVENT_GAP_DURATION = 1.85;
  const COSMOS_EVENTS = [
    { id: 'planet', duration: 11.0 },
    { id: 'supernova', duration: 9.0 },
    { id: 'moon', duration: 10.0 },
    { id: 'binary', duration: 9.0 },
    { id: 'comet', duration: 6.0 }
  ];
  let eventIndex = 0;
  let eventPhase = 'gap'; // 'gap' | 'active'
  let eventTimer = -0.35; // Slight calm breath after launch unveil before event #1 fades in
  let eventSeed = 104729;
  let eventMeta = {};

  // Offscreen high-resolution sprites (launch)
  let glowGoldSprite = null;
  let glowIceSprite = null;
  let glowWhiteSprite = null;
  let anamorphicFlareSprite = null;
  let diskInnerSprite = null;
  let diskOuterSprite = null;
  let diskScratchCanvas = null;
  let diskScratchCtx = null;
  let lensedHaloSprite = null;
  let grainPattern = null;

  // Offscreen celestial sprites (lazily built after launch for zero startup lag)
  let ringedPlanetSprite = null;
  let planetRingsSprite = null;
  let moonSprite = null;
  let supernovaNebulaSprite = null;
  let shockwaveRingSprite = null;
  let lazyBuildStage = 0;

  /* -------------------------------------------------------------------------
   * Offscreen High-Resolution Sprite Generators
   * ---------------------------------------------------------------------- */
  function createRadialSprite(size, stops) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const half = size * 0.5;
    const g = octx.createRadialGradient(half, half, 0, half, half, half);
    for (let i = 0; i < stops.length; i++) {
      g.addColorStop(stops[i][0], stops[i][1]);
    }
    octx.fillStyle = g;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  function createGrainCanvas() {
    const size = 128;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const rand = mulberry32(4291337);
    for (let i = 0; i < data.length; i += 4) {
      const n = Math.floor(rand() * 255);
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 13;
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function createAnamorphicFlareSprite() {
    const w = 512;
    const h = 128;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    const img = octx.createImageData(w, h);
    const data = img.data;

    for (let y = 0; y < h; y++) {
      const ny = (y - h * 0.5) / (h * 0.5);
      const ny2 = ny * ny;
      const coreV = Math.exp(-ny2 * 44.0);
      const wideV = Math.exp(-ny2 * 7.5);
      for (let x = 0; x < w; x++) {
        const nx = (x - w * 0.5) / (w * 0.5);
        const ax = Math.abs(nx);
        if (ax >= 1) continue;
        const streakH = Math.pow(1 - ax, 2.2) * Math.exp(-nx * nx * 3.1);
        const bloom = Math.exp(-(nx * nx * 16.0 + ny2 * 10.5));
        const val = clamp(streakH * coreV * 0.92 + streakH * wideV * 0.24 + bloom * 0.65, 0, 1);
        const tipMix = clamp(ax * 1.15 - 0.15, 0, 1);

        const r = lerp(255, 198, tipMix * 0.45);
        const g = lerp(246, 212, tipMix * 0.32);
        const b = lerp(224, 255, tipMix * 0.72);
        const idx = (y * w + x) * 4;
        data[idx] = Math.round(r);
        data[idx + 1] = Math.round(g);
        data[idx + 2] = Math.round(b);
        data[idx + 3] = Math.round(val * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  /**
   * Seamless swirling Keplerian accretion disk plasma layer (top-down circular sprite).
   * Strictly integer angular harmonics guarantee ZERO seam at +/-PI even under 18x zoom.
   */
  function createAccretionDiskLayer(size, innerR, outerR, spiralTightness, intensityScale, hotBias) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const invHalf = 1 / half;

    for (let py = 0; py < size; py++) {
      const ny = (py + 0.5 - half) * invHalf;
      const ny2 = ny * ny;
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5 - half) * invHalf;
        const r2 = nx * nx + ny2;
        if (r2 >= outerR * outerR || r2 <= innerR * innerR) continue;
        const r = Math.sqrt(r2);
        const u = (r - innerR) / (outerR - innerR);
        const th = Math.atan2(ny, nx);

        // Smooth logarithmic Keplerian shear (integer k -> 100% periodic, zero seam)
        const shear = Math.log(r + 0.085) * spiralTightness;
        const s1 = th + shear;
        const s2 = 2 * th + shear * 1.45;
        const s3 = 3 * th + shear * 1.85;
        const s5 = 5 * th + shear * 2.35;
        const s8 = 8 * th + shear * 2.85;

        const w1 = 0.5 + 0.5 * Math.sin(s1 + 2.6 * r);
        const w2 = 0.5 + 0.5 * Math.cos(s2 - 4.4 * r);
        const w3 = 0.5 + 0.5 * Math.sin(s3 + 9.2 * r + Math.cos(s1) * 0.65);
        const w4 = 0.5 + 0.5 * Math.cos(s5 - 16.5 * r + Math.sin(s2) * 0.45);
        const w5 = 0.5 + 0.5 * Math.sin(s8 + 27.0 * r);

        // Continuous concentric density rings (authentic Interstellar banded striations)
        const ringBand =
          0.56 +
          0.22 * Math.sin(r * 58.0 + w1 * 1.8) +
          0.14 * Math.cos(r * 106.0 - w2 * 2.1) +
          0.08 * Math.sin(r * 182.0 + w3 * 1.5);

        const plasma = clamp(ringBand * (0.48 + 0.24 * w1 + 0.16 * w2 + 0.12 * w3 + 0.09 * w4 + 0.05 * w5), 0, 1.35);

        // Radial fade: crisp hot onset just outside horizon, long feathery outer dissipation
        const innerFade = smoothstep(0.0, hotBias > 0.5 ? 0.08 : 0.16, u);
        const outerFade = Math.pow(1 - smoothstep(0.28, 1.0, u), 1.65);
        const env = innerFade * outerFade;

        const temp = clamp((1 - u * 0.92) * (0.68 + 0.36 * plasma) + hotBias * (1 - u) * 0.28, 0, 1);

        // Blackbody gradient: copper-crimson -> molten amber -> champagne gold -> hot ivory
        let cr, cg, cb;
        if (temp > 0.72) {
          const k = (temp - 0.72) / 0.28;
          cr = lerp(255, 255, k);
          cg = lerp(218, 251, k);
          cb = lerp(154, 240, k);
        } else if (temp > 0.38) {
          const k = (temp - 0.38) / 0.34;
          cr = lerp(228, 255, k);
          cg = lerp(136, 218, k);
          cb = lerp(52, 154, k);
        } else {
          const k = temp / 0.38;
          cr = lerp(112, 228, k);
          cg = lerp(34, 136, k);
          cb = lerp(12, 52, k);
        }

        const alpha = clamp(env * Math.pow(plasma, 1.08) * intensityScale, 0, 1);
        const idx = (py * size + px) * 4;
        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  /**
   * Seamless Gravitationally Lensed Halo Sprite (upper & lower Einstein arches
   * wrapping cleanly over and under the pitch-black shadow sphere, zero seams!).
   */
  function createLensedHaloSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const invHalf = 1 / half;
    const shadowNorm = 0.44; // rShadow sits at 44% of sprite half-width

    for (let py = 0; py < size; py++) {
      const ny = (py + 0.5 - half) * invHalf;
      const ny2 = ny * ny;
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5 - half) * invHalf;
        const dist = Math.sqrt(nx * nx + ny2);
        const r = dist / shadowNorm;

        // Strictly clear inside the event horizon shadow (smooth anti-aliased edge)
        if (r < 0.96 || r > 2.24) continue;

        const th = Math.atan2(ny, nx);
        const absSin = Math.abs(Math.sin(th));
        const isUpper = ny < 0;

        // Relativistic Doppler asymmetry: left approaching limb bright white-gold, right copper-crimson
        const doppler = 0.5 - 0.5 * Math.cos(th); // 1.0 left, 0.0 right
        const beam = 0.42 + 0.88 * Math.pow(doppler, 1.4);

        // Arch radial envelope: broader over north pole, sleeker under south pole
        const dr = Math.max(0, r - 0.995);
        const archWidth = isUpper
          ? 0.24 + 0.34 * Math.pow(absSin, 0.72)
          : 0.17 + 0.22 * Math.pow(absSin, 0.85);
        const falloff = Math.exp(-Math.pow(dr / archWidth, 1.38));

        // Continuous warped gas striations hugging the critical curve
        const warp = Math.pow(dr, 0.72);
        const fiber =
          0.55 +
          0.22 * Math.sin(warp * 38.0 + th * 2.0 + Math.cos(th * 3.0) * 0.55) +
          0.15 * Math.cos(warp * 74.0 - th * 3.0) +
          0.08 * Math.sin(warp * 124.0 + th * 5.0);

        // Crisp inner Einstein photon ring right at r = 1.00 .. 1.045
        const photonGlow = Math.exp(-Math.pow((r - 1.012) / 0.038, 2.0));
        const outerSoft = Math.exp(-Math.pow(dr / 0.56, 1.25)) * 0.32;

        // Clean horizon occlusion mask right at r = 0.99..1.00
        const edgeMask = smoothstep(0.965, 1.004, r);
        const archAlpha = (falloff * fiber * (isUpper ? 0.96 : 0.74) + outerSoft) * beam;
        const total = clamp((archAlpha + photonGlow * (0.68 + 0.45 * beam)) * edgeMask, 0, 1);
        if (total < 0.004) continue;

        // Color blend across photon ring -> warm amber -> receding copper
        const hot = clamp(photonGlow * 0.82 + Math.pow(doppler, 1.25) * falloff * 0.78, 0, 1);
        let cr, cg, cb;
        if (hot > 0.64) {
          const k = (hot - 0.64) / 0.36;
          cr = lerp(255, 255, k);
          cg = lerp(218, 251, k);
          cb = lerp(152, 240, k);
        } else if (hot > 0.28) {
          const k = (hot - 0.28) / 0.36;
          cr = lerp(212, 255, k);
          cg = lerp(124, 218, k);
          cb = lerp(46, 152, k);
        } else {
          const k = hot / 0.28;
          cr = lerp(110, 212, k);
          cg = lerp(36, 124, k);
          cb = lerp(14, 46, k);
        }

        const idx = (py * size + px) * 4;
        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(total * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function initLaunchSprites() {
    if (diskOuterSprite) return;

    glowGoldSprite = createRadialSprite(256, [
      [0.0, 'rgba(255, 251, 242, 1.0)'],
      [0.14, 'rgba(255, 217, 154, 0.86)'],
      [0.36, 'rgba(232, 145, 58, 0.34)'],
      [0.66, 'rgba(122, 41, 16, 0.11)'],
      [1.0, 'rgba(0, 0, 0, 0)']
    ]);

    glowIceSprite = createRadialSprite(256, [
      [0.0, 'rgba(236, 246, 255, 1.0)'],
      [0.18, 'rgba(130, 194, 255, 0.56)'],
      [0.52, 'rgba(92, 156, 232, 0.14)'],
      [1.0, 'rgba(0, 0, 0, 0)']
    ]);

    glowWhiteSprite = createRadialSprite(256, [
      [0.0, 'rgba(255, 254, 250, 1.0)'],
      [0.24, 'rgba(255, 244, 224, 0.72)'],
      [0.58, 'rgba(242, 184, 102, 0.18)'],
      [1.0, 'rgba(0, 0, 0, 0)']
    ]);

    anamorphicFlareSprite = createAnamorphicFlareSprite();

    // Two seamless Keplerian plasma layers (counter-speed rotation eliminates any static feel)
    diskInnerSprite = createAccretionDiskLayer(512, 0.215, 0.62, 6.2, 1.08, 0.92);
    diskOuterSprite = createAccretionDiskLayer(512, 0.24, 0.98, 4.4, 0.92, 0.22);

    // Scratch buffer where rotating disk layers receive stationary relativistic Doppler beaming
    diskScratchCanvas = document.createElement('canvas');
    diskScratchCanvas.width = 640;
    diskScratchCanvas.height = 240;
    diskScratchCtx = diskScratchCanvas.getContext('2d');

    // Continuous gravitationally lensed upper/lower Einstein arches + inner photon glow
    lensedHaloSprite = createLensedHaloSprite(512);

    try {
      const grainCanvas = createGrainCanvas();
      grainPattern = ctx ? ctx.createPattern(grainCanvas, 'repeat') : null;
    } catch (_e) {
      grainPattern = null;
    }
  }

  /* -------------------------------------------------------------------------
   * Lazy Offscreen Celestial Sprites (Deep-Cosmos Sequential Showcase)
   * Built one per ambient frame after launch finishes so launch starts instantaneously.
   * ---------------------------------------------------------------------- */
  function createRingedPlanetSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const R = half * 0.84;
    const invR = 1 / R;

    // Upper-left grazing sunlight for sculptural executive silhouette
    const lx = -0.74;
    const ly = -0.34;
    const lz = 0.58;

    for (let py = 0; py < size; py++) {
      const dy = (py + 0.5 - half) * invR;
      const dy2 = dy * dy;
      for (let px = 0; px < size; px++) {
        const dx = (px + 0.5 - half) * invR;
        const r2 = dx * dx + dy2;
        if (r2 > 1.12) continue;

        const r = Math.sqrt(r2);
        const idx = (py * size + px) * 4;

        // Soft atmospheric limb scattering outside solid sphere edge
        if (r >= 1.0) {
          const atm = Math.exp(-Math.pow((r - 1.0) / 0.045, 1.8));
          const dotRim = clamp(dx * lx + dy * ly + 0.12, 0, 1);
          const alpha = atm * (0.08 + 0.42 * dotRim);
          data[idx] = 216;
          data[idx + 1] = 202;
          data[idx + 2] = 180;
          data[idx + 3] = Math.round(clamp(alpha, 0, 1) * 255);
          continue;
        }

        const dz = Math.sqrt(Math.max(0, 1 - r2));
        const ndl = dx * lx + dy * ly + dz * lz;
        const diff = smoothstep(-0.08, 0.88, ndl);
        const limbDark = Math.pow(dz, 0.36);

        // Tilted latitude bands with gentle turbulent shear eddies
        const lat = dy * 0.94 - dx * 0.24;
        const eddy = Math.sin(dx * 5.2 + lat * 12.0 + Math.cos(lat * 20.0) * 0.45) * 0.018;
        const b = lat + eddy;
        const band1 = 0.5 + 0.5 * Math.sin(b * 21.0);
        const band2 = 0.5 + 0.5 * Math.cos(b * 43.0 + 1.1);
        const band3 = 0.5 + 0.5 * Math.sin(b * 88.0 - 0.5);
        const tone = clamp(0.45 * band1 + 0.35 * band2 + 0.20 * band3, 0, 1);

        // Muted luxury Saturn palette: warm parchment, taupe-slate, brushed bronze
        const albR = lerp(118, 224, tone);
        const albG = lerp(108, 206, tone);
        const albB = lerp(102, 178, tone);

        // Grazing Fresnel sunlit rim highlight
        const fresnel = Math.pow(1 - dz, 3.2) * smoothstep(-0.05, 0.65, ndl);
        const lit = 0.045 + diff * limbDark * 0.96;

        const cr = clamp(albR * lit + fresnel * 190, 0, 255);
        const cg = clamp(albG * lit + fresnel * 176, 0, 255);
        const cb = clamp(albB * lit + fresnel * 158, 0, 255);
        const edgeAA = 1 - smoothstep(0.985, 1.0, r);

        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(edgeAA * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function createPlanetRingsSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const invHalf = 1 / half;

    for (let py = 0; py < size; py++) {
      const ny = (py + 0.5 - half) * invHalf;
      const ny2 = ny * ny;
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5 - half) * invHalf;
        const r2 = nx * nx + ny2;
        if (r2 < 0.25 || r2 > 0.96) continue;
        const r = Math.sqrt(r2);

        // C-ring (inner faint) -> B-ring (luminous dense) -> Cassini Gap -> A-ring -> Encke Gap
        const innerC = smoothstep(0.50, 0.54, r) * (1 - smoothstep(0.61, 0.64, r)) * 0.22;
        const ringB = smoothstep(0.61, 0.64, r) * (1 - smoothstep(0.77, 0.79, r)) * 0.85;
        const cassini = 1 - smoothstep(0.775, 0.785, r) * (1 - smoothstep(0.815, 0.825, r));
        const ringA = smoothstep(0.81, 0.83, r) * (1 - smoothstep(0.95, 0.98, r)) * 0.58;
        const encke = 1 - 0.82 * smoothstep(0.905, 0.910, r) * (1 - smoothstep(0.916, 0.922, r));

        const micro =
          0.74 +
          0.16 * Math.sin(r * 210.0) +
          0.10 * Math.cos(r * 410.0 + 0.8);

        const density = clamp((innerC + ringB + ringA) * cassini * encke * micro, 0, 1);
        if (density < 0.008) continue;

        // Subtle cool-ice outer tint & warm champagne inner B-ring
        const warmMix = smoothstep(0.56, 0.92, r);
        const cr = lerp(228, 198, warmMix);
        const cg = lerp(212, 208, warmMix);
        const cb = lerp(184, 218, warmMix);

        const idx = (py * size + px) * 4;
        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(density * 230);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function createCrescentMoonSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const R = half * 0.84;
    const invR = 1 / R;

    // Dramatic crescent angle (sunlight grazing from upper-left rear)
    const lx = -0.89;
    const ly = -0.26;
    const lz = 0.37;

    // Deterministic crater seeds for realistic surface micro-relief
    const rand = mulberry32(77123);
    const craters = [];
    for (let i = 0; i < 24; i++) {
      craters.push({
        x: (rand() - 0.5) * 1.65,
        y: (rand() - 0.5) * 1.65,
        r: 0.06 + rand() * 0.14
      });
    }

    for (let py = 0; py < size; py++) {
      const dy = (py + 0.5 - half) * invR;
      const dy2 = dy * dy;
      for (let px = 0; px < size; px++) {
        const dx = (px + 0.5 - half) * invR;
        const r2 = dx * dx + dy2;
        if (r2 > 1.1) continue;
        const r = Math.sqrt(r2);
        const idx = (py * size + px) * 4;

        if (r >= 1.0) {
          const halo = Math.exp(-Math.pow((r - 1.0) / 0.036, 1.8));
          const sunRim = clamp(dx * lx + dy * ly + 0.14, 0, 1);
          data[idx] = 200;
          data[idx + 1] = 222;
          data[idx + 2] = 248;
          data[idx + 3] = Math.round(clamp(halo * (0.04 + 0.42 * sunRim), 0, 1) * 255);
          continue;
        }

        const dz = Math.sqrt(Math.max(0, 1 - r2));
        const relief = fbmPeriodic(dx * 3.8 + 1.2, dy * 3.8 - 0.7);
        let craterMod = 0;
        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          const cd = Math.hypot(dx - cr.x, dy - cr.y);
          if (cd < cr.r) {
            const u = cd / cr.r;
            craterMod += (u > 0.74 ? 0.14 : -0.10) * (1 - Math.abs(u - 0.5));
          }
        }

        const albedo = clamp(0.58 + 0.34 * relief + craterMod, 0.32, 1.05);
        const ndl = dx * lx + dy * ly + dz * lz;
        const sunLight = smoothstep(-0.04, 0.72, ndl);
        const rimGlow = Math.pow(1 - dz, 2.8) * smoothstep(-0.08, 0.55, ndl);

        // Cool slate-blue ambient earthshine softly illuminating the dark side
        const earthshine = 0.068 * Math.pow(dz, 0.42);
        const cr = clamp(albedo * (sunLight * 240 + earthshine * 116) + rimGlow * 170, 0, 255);
        const cg = clamp(albedo * (sunLight * 244 + earthshine * 150) + rimGlow * 204, 0, 255);
        const cb = clamp(albedo * (sunLight * 250 + earthshine * 202) + rimGlow * 238, 0, 255);
        const edgeAA = 1 - smoothstep(0.985, 1.0, r);

        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(edgeAA * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function createSupernovaNebulaSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const invHalf = 1 / half;

    for (let py = 0; py < size; py++) {
      const ny = (py + 0.5 - half) * invHalf;
      const ny2 = ny * ny;
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5 - half) * invHalf;
        const r = Math.sqrt(nx * nx + ny2);
        if (r >= 0.98) continue;

        const th = Math.atan2(ny, nx);
        const n1 = fbmPeriodic(nx * 2.6 + Math.cos(th) * 0.55, ny * 2.6 + Math.sin(th) * 0.55);
        const n2 = fbmPeriodic(nx * 5.1 - n1 * 1.4, ny * 5.1 + n1 * 1.4);
        const wisps = clamp(n1 * 0.62 + n2 * 0.52 - 0.16, 0, 1);

        const shell = Math.exp(-Math.pow((r - 0.52) / 0.24, 2.0));
        const core = Math.exp(-r * r * 10.5);
        const fadeOut = 1 - smoothstep(0.68, 0.98, r);
        const alpha = clamp((wisps * shell * 0.85 + core * 0.65) * fadeOut, 0, 1);
        if (alpha < 0.005) continue;

        // Delicate champagne-gold core -> muted copper-rose mid -> ice-plasma outer veil
        let cr, cg, cb;
        if (r < 0.42) {
          const k = r / 0.42;
          cr = lerp(255, 224, k);
          cg = lerp(236, 152, k);
          cb = lerp(196, 128, k);
        } else {
          const k = clamp((r - 0.42) / 0.48, 0, 1);
          cr = lerp(224, 118, k);
          cg = lerp(152, 178, k);
          cb = lerp(128, 240, k);
        }

        const idx = (py * size + px) * 4;
        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(alpha * 225);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function createShockwaveRingSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const img = octx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    const invHalf = 1 / half;

    for (let py = 0; py < size; py++) {
      const ny = (py + 0.5 - half) * invHalf;
      const ny2 = ny * ny;
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5 - half) * invHalf;
        const r = Math.sqrt(nx * nx + ny2);
        if (r < 0.52 || r > 0.99) continue;

        const th = Math.atan2(ny, nx);
        const mod = 0.72 + 0.28 * Math.sin(th * 5.0 + Math.cos(th * 3.0) * 0.9);
        const lead = Math.exp(-Math.pow((r - 0.875) / 0.024, 2.0));
        const innerFeather = Math.exp(-Math.pow((r - 0.82) / 0.095, 2.0)) * (r < 0.885 ? 1 : 0.35);
        const outerFade = 1 - smoothstep(0.90, 0.985, r);
        const density = clamp((lead * 0.82 + innerFeather * 0.44) * mod * outerFade, 0, 1);

        const mixIce = smoothstep(0.76, 0.91, r);
        const cr = lerp(255, 168, mixIce);
        const cg = lerp(224, 218, mixIce);
        const cb = lerp(180, 255, mixIce);

        const idx = (py * size + px) * 4;
        data[idx] = Math.round(cr);
        data[idx + 1] = Math.round(cg);
        data[idx + 2] = Math.round(cb);
        data[idx + 3] = Math.round(density * 235);
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function stepLazyCelestialBuild() {
    if (lazyBuildStage >= 5) return;
    if (lazyBuildStage === 0) ringedPlanetSprite = createRingedPlanetSprite(320);
    else if (lazyBuildStage === 1) planetRingsSprite = createPlanetRingsSprite(384);
    else if (lazyBuildStage === 2) moonSprite = createCrescentMoonSprite(288);
    else if (lazyBuildStage === 3) supernovaNebulaSprite = createSupernovaNebulaSprite(320);
    else if (lazyBuildStage === 4) shockwaveRingSprite = createShockwaveRingSprite(384);
    lazyBuildStage++;
  }

  /* -------------------------------------------------------------------------
   * Procedural Pool Initialization
   * ---------------------------------------------------------------------- */
  function initPools() {
    const rand = mulberry32(908172);

    // 540 multi-depth speed-of-light launch stars
    warpStars.length = 0;
    for (let i = 0; i < WARP_STAR_COUNT; i++) {
      const layer = rand();
      const speedTier = layer > 0.72 ? 1.55 : layer > 0.32 ? 1.0 : 0.62;
      const colorRoll = rand();
      warpStars.push({
        angle: rand() * TAU,
        z: 0.06 + rand() * 1.65,
        prevZ: 0.06 + rand() * 1.65,
        radialOffset: 0.02 + Math.pow(rand(), 0.74) * 1.24,
        speed: speedTier * (0.78 + rand() * 0.56),
        width: layer > 0.72 ? 0.85 + rand() * 1.15 : layer > 0.32 ? 0.55 + rand() * 0.85 : 0.40 + rand() * 0.55,
        alpha: 0.34 + rand() * 0.66,
        colorMode: colorRoll > 0.54 ? 'ice' : colorRoll > 0.22 ? 'white' : 'gold',
        bendSign: rand() < 0.5 ? -1 : 1,
        hasFringe: layer > 0.76 && rand() < 0.42
      });
    }

    // 120 whipping plasma/star streaks exclusively ramping up during Phase 3 horizon fall
    plungeStreaks.length = 0;
    for (let i = 0; i < PLUNGE_STREAK_COUNT; i++) {
      const roll = rand();
      plungeStreaks.push({
        angle: rand() * TAU,
        offset: (i / PLUNGE_STREAK_COUNT) + rand() * 0.08,
        spread: 0.22 + rand() * 1.05,
        lengthScale: 0.18 + rand() * 0.42,
        width: 0.8 + rand() * 2.1,
        alpha: 0.32 + rand() * 0.68,
        kind: roll < 0.48 ? 'white' : roll < 0.78 ? 'gold' : 'ice',
        swirl: (rand() - 0.5) * 0.14
      });
    }

    // 220 multi-layer twinkling background stars across 3 parallax depths
    ambientStars.length = 0;
    for (let i = 0; i < AMBIENT_STAR_COUNT; i++) {
      const u = i / AMBIENT_STAR_COUNT;
      // Layer 0: far (115), Layer 1: mid (75), Layer 2: near (30)
      const layer = u < 0.52 ? 0 : u < 0.86 ? 1 : 2;
      const depth = layer === 0 ? 0.24 + rand() * 0.18 : layer === 1 ? 0.48 + rand() * 0.22 : 0.76 + rand() * 0.24;
      const tint = rand();
      ambientStars.push({
        nx: rand(),
        ny: rand(),
        ox: 0,
        oy: 0,
        vx: (rand() - 0.5) * 0.0022 * depth,
        vy: (-0.0007 - rand() * 0.0018) * depth,
        layer: layer,
        depth: depth,
        size: layer === 0 ? 0.46 + rand() * 0.42 : layer === 1 ? 0.80 + rand() * 0.56 : 1.25 + rand() * 0.85,
        baseAlpha: layer === 0 ? 0.22 + rand() * 0.34 : layer === 1 ? 0.34 + rand() * 0.42 : 0.50 + rand() * 0.44,
        phase: rand() * TAU,
        phaseSpeed: 0.45 + rand() * 1.45,
        colorKind: tint > 0.78 ? 'gold' : tint > 0.40 ? 'ice' : 'white',
        sparkle: layer === 2 && rand() < 0.36
      });
    }
  }

  function resetWarpStars() {
    const rand = mulberry32(314159 + Math.floor(Math.random() * 99999));
    for (let i = 0; i < warpStars.length; i++) {
      const s = warpStars[i];
      s.z = 0.08 + rand() * 1.62;
      s.prevZ = s.z;
      s.angle = rand() * TAU;
      s.radialOffset = 0.02 + Math.pow(rand(), 0.74) * 1.24;
    }
  }

  /* -------------------------------------------------------------------------
   * Resize Handling
   * ---------------------------------------------------------------------- */
  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || global.innerWidth || 1280));
    const h = Math.max(1, Math.round(rect.height || global.innerHeight || 720));
    const nextDpr = Math.min(global.devicePixelRatio || 1, 2);

    if (w !== width || h !== height || nextDpr !== dpr || canvas.width !== Math.round(w * nextDpr)) {
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      centerX = width * 0.5;
      centerY = height * 0.5;
      minDim = Math.min(width, height);
      maxRadius = Math.hypot(centerX, centerY);

      if (!pointerActive) {
        pointerX = centerX;
        pointerY = centerY;
        smoothPointerX = centerX;
        smoothPointerY = centerY;
      }
    }
  }

  /* -------------------------------------------------------------------------
   * Launch Completion Event
   * ---------------------------------------------------------------------- */
  function emitLaunchComplete(skipped) {
    if (launchEventFired) return;
    launchEventFired = true;

    try {
      global.dispatchEvent(
        new CustomEvent('launch:complete', { detail: { skipped: Boolean(skipped) } })
      );
    } catch (_e) {
      // Legacy fallback omitted intentionally
    }

    if (typeof api.onLaunchComplete === 'function') {
      try {
        api.onLaunchComplete({ skipped: Boolean(skipped) });
      } catch (_e) {
        // Keep engine loop resilient
      }
    }
  }

  /* -------------------------------------------------------------------------
   * Drawing Helpers
   * ---------------------------------------------------------------------- */
  function drawSpriteCentered(sprite, x, y, radius, alpha) {
    if (alpha <= 0.002 || radius <= 0.5 || !sprite) return;
    const size = radius * 2;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(sprite, x - radius, y - radius, size, size);
    ctx.globalAlpha = 1;
  }

  function drawDiffractionSpikes(x, y, armLen, widthPx, colorRgb, alpha) {
    if (alpha <= 0.004 || armLen <= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const gH = ctx.createLinearGradient(x - armLen, y, x + armLen, y);
    gH.addColorStop(0, rgba(colorRgb, 0));
    gH.addColorStop(0.46, rgba(colorRgb, alpha * 0.58));
    gH.addColorStop(0.5, rgba(COL.pureWhite, Math.min(1, alpha * 1.15)));
    gH.addColorStop(0.54, rgba(colorRgb, alpha * 0.58));
    gH.addColorStop(1, rgba(colorRgb, 0));
    ctx.fillStyle = gH;
    ctx.fillRect(x - armLen, y - widthPx * 0.5, armLen * 2, widthPx);

    const vLen = armLen * 0.82;
    const gV = ctx.createLinearGradient(x, y - vLen, x, y + vLen);
    gV.addColorStop(0, rgba(colorRgb, 0));
    gV.addColorStop(0.46, rgba(colorRgb, alpha * 0.52));
    gV.addColorStop(0.5, rgba(COL.pureWhite, Math.min(1, alpha * 1.1)));
    gV.addColorStop(0.54, rgba(colorRgb, alpha * 0.52));
    gV.addColorStop(1, rgba(colorRgb, 0));
    ctx.fillStyle = gV;
    ctx.fillRect(x - widthPx * 0.5, y - vLen, widthPx, vLen * 2);

    ctx.restore();
  }

  function drawSubtleGrain(alpha) {
    if (!grainPattern || alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  /* -------------------------------------------------------------------------
   * STATE 1 — Photorealistic Seamless Gargantua Launch Renderers
   * ---------------------------------------------------------------------- */
  function updateAndDrawWarpStars(dt, t, bhRadius, bhAppear, plungeFactor) {
    // Phase 1: rapid lightspeed ramp; Phase 2: controlled relativistic cruise; Phase 3: fierce fall
    const phase1Ramp = easeInCubic(clamp(t / T_WARP_END, 0, 1));
    const phase2Ease = smoothstep(T_WARP_END, T_WARP_END + 0.52, t);
    const warpSpeed =
      lerp(0.22, 2.55, phase1Ramp) * lerp(1.0, 0.62, phase2Ease) +
      Math.pow(plungeFactor, 1.45) * 4.4;
    const alphaScale = clamp(smoothstep(0.0, 0.16, t) * (1 - smoothstep(T_PLUNGE_END - 0.18, T_PLUNGE_END, t)), 0, 1);
    if (alphaScale <= 0.003) return;

    const focal = maxRadius * 0.72;
    const deflectR = bhRadius * (1.18 + plungeFactor * 0.25);
    const curvePower = bhAppear * (1 - plungeFactor * 0.45);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < warpStars.length; i++) {
      const s = warpStars[i];
      s.prevZ = s.z;
      s.z -= dt * warpSpeed * s.speed;

      if (s.z <= 0.04) {
        s.z = 1.18 + (i % 23) * 0.028 + (Math.sin(t * 17.3 + i) * 0.5 + 0.5) * 0.22;
        s.prevZ = s.z;
        s.angle += 0.41;
      }

      const invZ = 1 / s.z;
      const tailLag = Math.min(0.55, (0.045 + warpSpeed * 0.105) * s.speed);
      const prevZ = Math.min(2.1, s.prevZ + tailLag);
      const invPrevZ = 1 / prevZ;

      let rH = s.radialOffset * focal * invZ;
      let rT = s.radialOffset * focal * invPrevZ;
      if (rT > maxRadius * 1.42) continue;

      // Gravitational Einstein lensing bend pulling rays cleanly around Gargantua silhouette
      let aH = s.angle;
      let aT = s.angle;
      let occlude = 1;
      if (curvePower > 0.01 && rH < deflectR * 2.9) {
        const proxH = clamp(1 - rH / (deflectR * 2.9), 0, 1);
        const proxT = clamp(1 - rT / (deflectR * 2.9), 0, 1);
        const bendH = proxH * proxH * 0.28 * curvePower * s.bendSign;
        const bendT = proxT * proxT * 0.28 * curvePower * s.bendSign;
        aH += bendH;
        aT += bendT;
        if (bhRadius > 1 && rH < deflectR) {
          rH = lerp(rH, deflectR + 3, curvePower * 0.78);
          occlude = lerp(1, 0.28, curvePower * 0.72);
        }
        if (bhRadius > 1 && rT < deflectR * 0.98) {
          rT = lerp(rT, deflectR * 0.99, curvePower * 0.78);
        }
      }

      const cosH = Math.cos(aH);
      const sinH = Math.sin(aH);
      const x1 = centerX + Math.cos(aT) * rT;
      const y1 = centerY + Math.sin(aT) * rT;
      const x2 = centerX + cosH * rH;
      const y2 = centerY + sinH * rH;

      const depthFade = smoothstep(1.75, 0.30, s.z);
      const centerFade = smoothstep(8, 52, rH);
      const alpha = s.alpha * depthFade * centerFade * alphaScale * occlude;
      if (alpha <= 0.01) continue;

      const distRatio = clamp(rH / maxRadius, 0, 1);
      const lw = s.width * (0.62 + invZ * 0.32 + warpSpeed * 0.12);

      let headRgb;
      let tailRgb;
      if (s.colorMode === 'ice' || distRatio > 0.62) {
        headRgb = COL.iceWhite;
        tailRgb = mixRgb(COL.iceBlue, COL.cyanFringe, phase1Ramp * 0.45);
      } else if (s.colorMode === 'gold') {
        headRgb = COL.warmWhite;
        tailRgb = mixRgb(COL.warmGold, COL.moltenAmber, 0.42);
      } else {
        headRgb = COL.pureWhite;
        tailRgb = mixRgb(COL.iceWhite, COL.iceBlue, 0.38);
      }

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, rgba(tailRgb, 0));
      grad.addColorStop(0.60, rgba(tailRgb, alpha * 0.56));
      grad.addColorStop(1, rgba(headRgb, Math.min(1, alpha * 1.15)));

      ctx.strokeStyle = grad;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Subtle relativistic aberration fringe on brightest fast stars
      const fringe = clamp(smoothstep(0.6, 1.0, phase1Ramp) + plungeFactor * 0.7, 0, 1);
      if (s.hasFringe && fringe > 0.1 && distRatio > 0.3 && alpha > 0.14) {
        const px = -sinH * 1.15 * fringe;
        const py = cosH * 1.15 * fringe;
        ctx.strokeStyle = rgba(COL.cyanFringe, alpha * 0.22 * fringe);
        ctx.lineWidth = Math.max(0.45, lw * 0.48);
        ctx.beginPath();
        ctx.moveTo(x1 + px, y1 + py);
        ctx.lineTo(x2 + px, y2 + py);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Composite seamless rotating Keplerian accretion disk into an offscreen buffer
   * and apply stationary relativistic Doppler beaming (#fffbf2 left -> #7a2910 right).
   */
  function updateDiskFrameBuffer(t, plungeFactor) {
    if (!diskScratchCtx || !diskOuterSprite || !diskInnerSprite) return;

    const dw = diskScratchCanvas.width;
    const dh = diskScratchCanvas.height;
    const cx = dw * 0.5;
    const cy = dh * 0.5;

    diskScratchCtx.setTransform(1, 0, 0, 1, 0, 0);
    diskScratchCtx.clearRect(0, 0, dw, dh);

    // Draw perspective-squashed rotating concentric plasma layers (ZERO segment seams, zero clipping!)
    const squashRatio = clamp(0.28 + plungeFactor * 0.04, 0.24, 0.34);
    diskScratchCtx.save();
    diskScratchCtx.translate(cx, cy);
    diskScratchCtx.scale(1, squashRatio);

    // Outer slower Keplerian layer
    diskScratchCtx.save();
    diskScratchCtx.rotate(t * 0.55);
    diskScratchCtx.globalCompositeOperation = 'source-over';
    diskScratchCtx.drawImage(diskOuterSprite, -cx, -cx, dw, dw);
    diskScratchCtx.restore();

    // Inner rapid Keplerian layer (additive glow)
    diskScratchCtx.save();
    diskScratchCtx.rotate(t * 1.18 + 1.2);
    diskScratchCtx.globalCompositeOperation = 'lighter';
    diskScratchCtx.drawImage(diskInnerSprite, -cx, -cx, dw, dw);
    diskScratchCtx.restore();

    diskScratchCtx.restore();

    // Apply stationary Relativistic Doppler Beaming strictly over existing plasma alpha
    diskScratchCtx.save();
    diskScratchCtx.globalCompositeOperation = 'source-atop';

    // Redshift / darken receding right limb to deep copper-crimson (#7a2910)
    const rightGrad = diskScratchCtx.createLinearGradient(0, 0, dw, 0);
    rightGrad.addColorStop(0.0, 'rgba(255, 251, 242, 0)');
    rightGrad.addColorStop(0.45, 'rgba(232, 145, 58, 0.10)');
    rightGrad.addColorStop(0.75, 'rgba(122, 41, 16, 0.56)');
    rightGrad.addColorStop(1.0, 'rgba(72, 18, 6, 0.72)');
    diskScratchCtx.fillStyle = rightGrad;
    diskScratchCtx.fillRect(0, 0, dw, dh);

    // Blazing blueshifted/white-gold approaching left limb
    const leftGrad = diskScratchCtx.createRadialGradient(
      dw * 0.30,
      cy,
      dw * 0.02,
      dw * 0.32,
      cy,
      dw * 0.38
    );
    leftGrad.addColorStop(0.0, 'rgba(255, 251, 242, 0.78)');
    leftGrad.addColorStop(0.32, 'rgba(255, 217, 154, 0.42)');
    leftGrad.addColorStop(0.72, 'rgba(232, 145, 58, 0.08)');
    leftGrad.addColorStop(1.0, 'rgba(232, 145, 58, 0)');
    // Keep source-atop strictly so relativistic brightening ONLY touches actual plasma alpha (zero box edge!)
    diskScratchCtx.globalCompositeOperation = 'source-atop';
    diskScratchCtx.fillStyle = leftGrad;
    diskScratchCtx.fillRect(0, 0, dw, dh);

    diskScratchCtx.restore();

    // Soft elliptical edge feather guard so zoomed edges never show a canvas border
    diskScratchCtx.save();
    diskScratchCtx.globalCompositeOperation = 'destination-in';
    const maskGrad = diskScratchCtx.createRadialGradient(cx, cy, dw * 0.14, cx, cy, dw * 0.485);
    maskGrad.addColorStop(0.0, 'rgba(255,255,255,1)');
    maskGrad.addColorStop(0.76, 'rgba(255,255,255,0.95)');
    maskGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    diskScratchCtx.fillStyle = maskGrad;
    diskScratchCtx.fillRect(0, 0, dw, dh);
    diskScratchCtx.restore();
  }

  /* Photorealistic Gargantua Black Hole Renderer (zero segment seams at any zoom) */
  function drawBlackHole(t, bhAppear, plungeFactor) {
    if (bhAppear <= 0.005) return;

    // Exponential fall straight into the event horizon (up to 18x scale!)
    const plungeZoom = 1 + Math.pow(plungeFactor, 3.25) * 17.2;
    const baseRadius = minDim * 0.122;
    const rShadow = baseRadius * lerp(0.56, 1.0, easeOutCubic(bhAppear)) * plungeZoom;
    const alpha = clamp(smoothstep(0, 0.25, bhAppear), 0, 1);

    // Refresh rotating Doppler-beamed accretion disk offscreen texture
    updateDiskFrameBuffer(t, plungeFactor);

    const diskHalfW = rShadow * 4.25;
    const diskHalfH = diskHalfW * DISK_SQUASH * (1 + plungeFactor * 0.24);
    const tilt = DISK_TILT_BASE + plungeFactor * 0.115;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(tilt);

    // 1. Wide Ambient Gravitational Nebula Halo
    drawSpriteCentered(glowGoldSprite, -rShadow * 0.22, 0, rShadow * 4.8, alpha * 0.34);
    drawSpriteCentered(glowGoldSprite, 0, 0, rShadow * 2.55, alpha * 0.50);
    drawSpriteCentered(glowIceSprite, -rShadow * 1.18, -rShadow * 0.12, rShadow * 1.95, alpha * 0.10);

    // 2. Back Half of Seamless Accretion Disk (upper half behind event horizon)
    const dw = diskScratchCanvas.width;
    const dh = diskScratchCanvas.height;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.96;
    ctx.drawImage(
      diskScratchCanvas,
      0, 0, dw, dh * 0.5,
      -diskHalfW, -diskHalfH, diskHalfW * 2, diskHalfH
    );
    ctx.restore();

    // 3. Seamless Gravitationally Lensed Halo Sprite (continuous upper & lower Einstein arches)
    const haloRadius = rShadow / 0.44;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * (0.94 + plungeFactor * 0.12);
    ctx.drawImage(lensedHaloSprite, -haloRadius, -haloRadius, haloRadius * 2, haloRadius * 2);
    ctx.restore();

    // Subtle secondary counter-drifting whisper glow inside arches
    drawSpriteCentered(glowGoldSprite, -rShadow * 0.16, -rShadow * 0.92, rShadow * 0.85, alpha * 0.22);

    // 4. Pure Pitch-Black Event Horizon Shadow (#000000)
    const shadowGrad = ctx.createRadialGradient(0, 0, rShadow * 0.93, 0, 0, rShadow * 1.012);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,1)');
    shadowGrad.addColorStop(0.95, 'rgba(0,0,0,1)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, rShadow * 1.012, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(0, 0, rShadow * 0.985, 0, TAU);
    ctx.fill();

    // 5. Vector-Razor Continuous Photon Ring (stays crisp even at 18x zoom!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ringGrad = ctx.createLinearGradient(-rShadow, 0, rShadow, 0);
    ringGrad.addColorStop(0.0, rgba(COL.warmWhite, alpha * 0.98));
    ringGrad.addColorStop(0.28, rgba(COL.champagne, alpha * 0.88));
    ringGrad.addColorStop(0.68, rgba(COL.moltenAmber, alpha * 0.62));
    ringGrad.addColorStop(1.0, rgba(COL.burntCopper, alpha * 0.48));

    ctx.strokeStyle = rgba(COL.moltenAmber, alpha * 0.22);
    ctx.lineWidth = Math.max(3, rShadow * 0.085);
    ctx.beginPath();
    ctx.arc(0, 0, rShadow * 1.018, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = Math.max(1.25, rShadow * 0.019);
    ctx.beginPath();
    ctx.arc(0, 0, rShadow * 1.008, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = rgba(COL.warmWhite, alpha * 0.94);
    ctx.lineWidth = Math.max(0.75, rShadow * 0.008);
    ctx.beginPath();
    ctx.arc(0, 0, rShadow * 1.003, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // 6. Front Half of Seamless Accretion Disk (sweeps across front of event horizon shadow!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 1.0;
    ctx.drawImage(
      diskScratchCanvas,
      0, dh * 0.5, dw, dh * 0.5,
      -diskHalfW, 0, diskHalfW * 2, diskHalfH
    );
    ctx.restore();

    // 7. Blazing Approaching Limb Glow & Seamless Anamorphic Warm-White Flare
    drawSpriteCentered(glowWhiteSprite, -rShadow * 1.15, rShadow * 0.02, rShadow * 0.88, alpha * (0.42 + plungeFactor * 0.28));

    if (anamorphicFlareSprite) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * (0.48 + plungeFactor * 0.34);
      const fw = rShadow * (4.1 + plungeFactor * 1.8);
      const fh = rShadow * 0.56;
      ctx.drawImage(anamorphicFlareSprite, -fw - rShadow * 0.55, -fh * 0.5, fw * 2, fh);
      ctx.restore();
    }

    ctx.restore();
  }

  /* Phase 3 — High-speed stars & luminous plasma whipping violently past camera edges */
  function drawPlungeStreaks(t, plungeFactor) {
    if (plungeFactor <= 0.03) return;
    const intensity = Math.pow(plungeFactor, 1.3);
    const fadeOut = 1 - smoothstep(0.93, 1.0, plungeFactor);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (let i = 0; i < plungeStreaks.length; i++) {
      const f = plungeStreaks[i];
      const p = (plungeFactor * 1.85 + f.offset) % 1;
      const r0 = lerp(minDim * 0.08, maxRadius * 1.36, Math.pow(p, 1.85)) * f.spread;
      const r1 = r0 * (1 + f.lengthScale * (0.75 + intensity * 1.45));
      const a0 = f.angle + f.swirl * p + t * 0.22 * (i % 2 === 0 ? 1 : -1);
      const a1 = a0 + f.swirl * 0.35;

      const x0 = Math.cos(a0) * r0;
      const y0 = Math.sin(a0) * r0;
      const x1 = Math.cos(a1) * r1;
      const y1 = Math.sin(a1) * r1;

      const a = f.alpha * intensity * fadeOut * Math.sin(p * Math.PI);
      if (a < 0.014) continue;

      const rgb = f.kind === 'white' ? COL.pureWhite : f.kind === 'gold' ? COL.champagne : COL.iceWhite;
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, rgba(rgb, 0));
      grad.addColorStop(0.62, rgba(rgb, a * 0.72));
      grad.addColorStop(1, rgba(COL.warmWhite, Math.min(1, a * 1.1)));

      ctx.strokeStyle = grad;
      ctx.lineWidth = f.width * (0.75 + p * 1.9);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Subtle expanding relativistic horizon compression ring right before flash
    const ringR = lerp(minDim * 0.08, maxRadius * 0.98, easeInCubic(plungeFactor));
    const ringA = Math.sin(clamp((plungeFactor - 0.18) / 0.82, 0, 1) * Math.PI) * 0.34;
    if (ringA > 0.01) {
      ctx.strokeStyle = rgba(COL.champagne, ringA);
      ctx.lineWidth = 2.0 + plungeFactor * 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.stroke();
    }

    ctx.restore();
  }

  /* Minimalist Bottom-Center Launch Telemetry (JetBrains Mono) */
  function drawTelemetry(t) {
    const fadeIn = smoothstep(0.06, 0.30, t);
    const fadeOut = 1 - smoothstep(T_PLUNGE_END - 0.34, T_PLUNGE_END - 0.06, t);
    const alpha = fadeIn * fadeOut;
    if (alpha <= 0.01) return;

    let vel;
    if (t < T_WARP_END) {
      const u = clamp(t / T_WARP_END, 0, 1);
      vel = 0.08 + 0.88 * (1 - Math.exp(-4.6 * u)) / (1 - Math.exp(-4.6));
    } else if (t < T_BH_END) {
      vel = lerp(0.96, 0.9999, easeOutCubic((t - T_WARP_END) / (T_BH_END - T_WARP_END)));
    } else {
      vel = 0.9999;
    }

    let statusLabel;
    if (t < 0.56) {
      statusLabel = 'ACCELERATING';
    } else if (t < 1.32) {
      statusLabel = 'LIGHTSPEED';
    } else if (t < 2.86) {
      statusLabel = 'EVENT HORIZON';
    } else {
      statusLabel = 'SINGULARITY';
    }

    const barWidth = Math.min(204, Math.max(132, width * 0.22));
    const baseY = height - Math.max(34, height * 0.062);
    const progress = clamp(t / T_PLUNGE_END, 0, 1);
    const leftX = centerX - barWidth * 0.5;
    const rightX = centerX + barWidth * 0.5;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(216, 236, 255, 0.66)';
    ctx.fillText(statusLabel, leftX, baseY - 12);

    ctx.textAlign = 'right';
    ctx.fillStyle = t >= T_WARP_END ? 'rgba(255, 217, 154, 0.94)' : 'rgba(255, 251, 242, 0.90)';
    ctx.fillText(vel.toFixed(4) + 'c', rightX, baseY - 12);

    ctx.fillStyle = 'rgba(216, 236, 255, 0.14)';
    ctx.fillRect(leftX, baseY, barWidth, 1);

    const fillW = Math.max(1, barWidth * progress);
    const barGrad = ctx.createLinearGradient(leftX, baseY, leftX + barWidth, baseY);
    barGrad.addColorStop(0, 'rgba(130, 194, 255, 0.85)');
    barGrad.addColorStop(0.55, 'rgba(255, 217, 154, 0.95)');
    barGrad.addColorStop(1, 'rgba(255, 253, 248, 1.0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(leftX, baseY, fillW, 1);

    drawSpriteCentered(glowGoldSprite, leftX + fillW, baseY + 0.5, 6.0, 0.88);
    ctx.restore();
  }

  function drawTunnelVignette(warpIntensity, plungeFactor) {
    const innerR = Math.max(30, minDim * lerp(0.38, 0.20, plungeFactor * 0.45));
    const g = ctx.createRadialGradient(centerX, centerY, innerR, centerX, centerY, maxRadius * 1.06);
    g.addColorStop(0, 'rgba(3, 4, 6, 0)');
    g.addColorStop(0.64, 'rgba(3, 4, 6, ' + (0.26 + warpIntensity * 0.20).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(0, 0, 0, ' + (0.74 + warpIntensity * 0.14).toFixed(3) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  /* Main Launch Sequence Loop */
  function renderLaunchFrame(dt) {
    launchTime += dt;
    const t = launchTime;

    if (t >= T_FLASH_DISPATCH && !launchEventFired) {
      emitLaunchComplete(false);
    }

    if (t >= T_LAUNCH_END) {
      launching = false;
      ambientReveal = 0;
      if (!launchEventFired) emitLaunchComplete(false);
      renderAmbientFrame(dt);
      return;
    }

    // Phase 4: Clean radiant white-gold singularity flash fading over transparent canvas (NO muddy brown!)
    if (t >= T_PLUNGE_END) {
      const p = clamp((t - T_PLUNGE_END) / (T_LAUNCH_END - T_PLUNGE_END), 0, 1);
      const flashAlpha = Math.pow(1 - p, 2.2);

      ctx.clearRect(0, 0, width, height);

      const g = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        maxRadius * lerp(1.3, 1.95, p)
      );
      g.addColorStop(0, rgba(COL.pureWhite, flashAlpha));
      g.addColorStop(0.55, rgba(COL.flashIvory, flashAlpha * 0.96));
      g.addColorStop(1, rgba(COL.warmWhite, flashAlpha * 0.86));

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    // Phases 1-3: Full deep obsidian cinema render
    const warpRamp = easeInCubic(clamp(t / T_WARP_END, 0, 1));
    const bhAppear = smoothstep(T_WARP_END, T_WARP_END + 0.88, t);
    const plungeFactor = clamp((t - T_BH_END) / (T_PLUNGE_END - T_BH_END), 0, 1);

    // Subtle damped camera impulse during lightspeed punch & final plunge
    const s1 = warpRamp * (1 - smoothstep(T_WARP_END + 0.1, T_WARP_END + 0.72, t)) * 2.6;
    const s3 = Math.pow(plungeFactor, 2.3) * 7.2 * (1 - smoothstep(0.90, 1.0, plungeFactor));
    const amp = s1 + s3;
    const shakeX = amp > 0.05 ? (Math.sin(t * 71.3) + Math.cos(t * 43.1) * 0.55) * amp : 0;
    const shakeY = amp > 0.05 ? (Math.cos(t * 63.7) + Math.sin(t * 51.9) * 0.55) * amp : 0;

    ctx.fillStyle = '#030406';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Phase 1 central ignition bloom
    const ignition = smoothstep(0.0, 0.32, t) * (1 - smoothstep(0.75, 1.38, t));
    if (ignition > 0.01) {
      drawSpriteCentered(glowIceSprite, centerX, centerY, minDim * 0.44 * (0.65 + warpRamp * 0.65), ignition * 0.42);
      drawSpriteCentered(glowGoldSprite, centerX, centerY, minDim * 0.18 * (0.5 + warpRamp * 0.8), ignition * 0.52);
    }

    const baseRadius = minDim * 0.122;
    const currentShadowR = bhAppear > 0.01
      ? baseRadius * lerp(0.56, 1.0, easeOutCubic(bhAppear)) * (1 + Math.pow(plungeFactor, 3.25) * 17.2)
      : 0;

    // 540 multi-depth speed-of-light stars curving smoothly around Gargantua silhouette
    updateAndDrawWarpStars(dt, t, currentShadowR, bhAppear, plungeFactor);

    // Seamless Gargantua black hole
    drawBlackHole(t, bhAppear, plungeFactor);

    // Whipping high-velocity fall streaks
    drawPlungeStreaks(t, plungeFactor);

    ctx.restore();

    drawTunnelVignette(warpRamp * (1 - bhAppear * 0.42) + plungeFactor * 0.48, plungeFactor);
    drawSubtleGrain(0.22);
    drawTelemetry(t);

    // Clean rising white-gold singularity exposure bloom into Phase 4 peak (1.0 white)
    const preFlash = easeInExpo(smoothstep(T_PLUNGE_END - 0.54, T_PLUNGE_END, t));
    if (preFlash > 0.004) {
      const bloom = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        maxRadius * lerp(0.45, 1.48, preFlash)
      );
      bloom.addColorStop(0, rgba(COL.pureWhite, Math.min(1, preFlash * 1.15)));
      bloom.addColorStop(0.55, rgba(COL.flashIvory, preFlash * 0.96));
      bloom.addColorStop(1, rgba(COL.warmWhite, preFlash * 0.90));
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);
    }
  }

  /* -------------------------------------------------------------------------
   * STATE 2 — Sequential One-by-One Deep-Cosmos Celestial Events
   * ---------------------------------------------------------------------- */
  function prepareEventMeta(id) {
    eventSeed = (eventSeed * 1664525 + 1013904223) >>> 0;
    const rand = mulberry32(eventSeed);

    if (id === 'planet') {
      return {
        startX: width * (0.72 + rand() * 0.14),
        startY: height * (0.20 + rand() * 0.14),
        endX: width * (0.58 + rand() * 0.12),
        endY: height * (0.28 + rand() * 0.14),
        radius: clamp(minDim * (0.14 + rand() * 0.045), 68, 148),
        tilt: (-18 + rand() * 12) * DEG
      };
    }
    if (id === 'supernova') {
      const rightSide = rand() < 0.6;
      return {
        x: width * (rightSide ? 0.66 + rand() * 0.18 : 0.16 + rand() * 0.18),
        y: height * (0.18 + rand() * 0.34),
        maxR: clamp(minDim * (0.34 + rand() * 0.10), 180, 390),
        rot: rand() * TAU
      };
    }
    if (id === 'moon') {
      return {
        startX: width * (0.15 + rand() * 0.14),
        startY: height * (0.30 + rand() * 0.24),
        endX: width * (0.22 + rand() * 0.14),
        endY: height * (0.24 + rand() * 0.20),
        radius: clamp(minDim * (0.125 + rand() * 0.035), 58, 128),
        rot: (-14 + rand() * 28) * DEG
      };
    }
    if (id === 'binary') {
      const rightSide = rand() < 0.55;
      return {
        x: width * (rightSide ? 0.68 + rand() * 0.14 : 0.20 + rand() * 0.16),
        y: height * (0.22 + rand() * 0.26),
        orbitRx: clamp(minDim * (0.075 + rand() * 0.02), 38, 78),
        tilt: (-24 + rand() * 48) * DEG,
        phase0: rand() * TAU
      };
    }
    // comet
    const leftToRight = rand() < 0.55;
    return {
      leftToRight: leftToRight,
      startX: leftToRight ? -width * 0.08 : width * 1.08,
      startY: height * (0.12 + rand() * 0.22),
      endX: leftToRight ? width * 1.12 : -width * 0.12,
      endY: height * (0.42 + rand() * 0.26)
    };
  }

  function advanceCosmosEvent(dt) {
    if (reducedMotion) return;

    eventTimer += dt;
    if (eventPhase === 'gap') {
      if (eventTimer >= EVENT_GAP_DURATION) {
        eventPhase = 'active';
        eventTimer = 0;
        eventMeta = prepareEventMeta(COSMOS_EVENTS[eventIndex].id);
      }
    } else {
      const spec = COSMOS_EVENTS[eventIndex];
      if (eventTimer >= spec.duration) {
        eventPhase = 'gap';
        eventTimer = 0;
        eventIndex = (eventIndex + 1) % COSMOS_EVENTS.length;
      }
    }
  }

  function drawEventRingedPlanet(u, revealAlpha, parX, parY) {
    if (!ringedPlanetSprite || !planetRingsSprite) return;
    const env = smoothstep(0.0, 0.16, u) * (1 - smoothstep(0.84, 1.0, u));
    const vis = env * revealAlpha * lerp(0.56, 0.16, themeMix);
    if (vis <= 0.004) return;

    const px = lerp(eventMeta.startX, eventMeta.endX, easeInOutSine(u)) + parX * 0.55;
    const py = lerp(eventMeta.startY, eventMeta.endY, easeInOutSine(u)) + parY * 0.55 - smoothScrollProgress * 44;
    const R = eventMeta.radius;
    const ringHalfW = R * 2.38;
    const ringHalfH = ringHalfW * 0.285;
    const spriteSize = R * 2.38;
    const rw = planetRingsSprite.width;
    const rh = planetRingsSprite.height;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(eventMeta.tilt);
    ctx.globalAlpha = vis;

    // Back half of translucent double rings (with Cassini division)
    ctx.drawImage(
      planetRingsSprite,
      0, 0, rw, rh * 0.5,
      -ringHalfW, -ringHalfH, ringHalfW * 2, ringHalfH
    );

    // Subtle soft atmospheric backlight behind planet
    if (themeMix < 0.7) {
      drawSpriteCentered(glowGoldSprite, -R * 0.45, -R * 0.25, R * 1.65, vis * 0.28 * (1 - themeMix));
    }

    // Ringed Gas Giant sphere
    ctx.globalAlpha = vis;
    ctx.drawImage(ringedPlanetSprite, -spriteSize * 0.5, -spriteSize * 0.5, spriteSize, spriteSize);

    // Front half of tilted double rings sweeping cleanly in front of planet
    ctx.drawImage(
      planetRingsSprite,
      0, rh * 0.5, rw, rh * 0.5,
      -ringHalfW, 0, ringHalfW * 2, ringHalfH
    );

    ctx.restore();
  }

  function drawEventSupernova(u, revealAlpha, parX, parY) {
    if (!supernovaNebulaSprite || !shockwaveRingSprite) return;
    const x = eventMeta.x + parX * 0.48;
    const y = eventMeta.y + parY * 0.48 - smoothScrollProgress * 38;
    const themeScale = lerp(1.0, 0.24, themeMix);

    // Pinpoint ignition flare (0 -> 0.28)
    const ignite = smoothstep(0.0, 0.08, u) * (1 - smoothstep(0.18, 0.56, u));
    if (ignite > 0.005) {
      const flareR = lerp(minDim * 0.06, minDim * 0.22, easeOutCubic(clamp(u / 0.32, 0, 1)));
      drawSpriteCentered(glowWhiteSprite, x, y, flareR, ignite * 0.58 * revealAlpha * themeScale);
      drawDiffractionSpikes(x, y, flareR * 1.35, 1.3, COL.champagne, ignite * 0.54 * revealAlpha * themeScale);
    }

    // Feathered expanding shockwave ring (0.06 -> 0.90)
    const shockU = clamp((u - 0.06) / 0.84, 0, 1);
    if (shockU > 0 && shockU < 1) {
      const sr = lerp(18, eventMeta.maxR * 1.18, easeOutExpo(shockU));
      const sa = Math.sin(Math.pow(shockU, 0.65) * Math.PI) * 0.28 * revealAlpha * themeScale;
      if (sa > 0.005) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(eventMeta.rot + shockU * 0.08);
        ctx.globalCompositeOperation = themeMix < 0.5 ? 'lighter' : 'source-over';
        ctx.globalAlpha = sa;
        ctx.drawImage(shockwaveRingSprite, -sr, -sr, sr * 2, sr * 2);
        ctx.restore();
      }
    }

    // Soft nebula gas bloom dissolving gracefully into starlight (0.08 -> 1.0)
    const nebU = clamp((u - 0.08) / 0.92, 0, 1);
    if (nebU > 0) {
      const nr = lerp(24, eventMeta.maxR, easeOutCubic(nebU));
      const na = smoothstep(0.0, 0.20, nebU) * (1 - smoothstep(0.55, 1.0, nebU)) * 0.30 * revealAlpha * themeScale;
      if (na > 0.005) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(eventMeta.rot - nebU * 0.14);
        ctx.globalCompositeOperation = themeMix < 0.5 ? 'lighter' : 'source-over';
        ctx.globalAlpha = na;
        ctx.drawImage(supernovaNebulaSprite, -nr, -nr, nr * 2, nr * 2);
        ctx.restore();
      }
    }
  }

  function drawEventCrescentMoon(u, revealAlpha, parX, parY) {
    if (!moonSprite) return;
    const env = smoothstep(0.0, 0.18, u) * (1 - smoothstep(0.82, 1.0, u));
    const vis = env * revealAlpha * lerp(0.54, 0.15, themeMix);
    if (vis <= 0.004) return;

    const x = lerp(eventMeta.startX, eventMeta.endX, easeInOutSine(u)) + parX * 0.36;
    const y = lerp(eventMeta.startY, eventMeta.endY, easeInOutSine(u)) + parY * 0.36 - smoothScrollProgress * 32;
    const spriteSize = eventMeta.radius * 2.38;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(eventMeta.rot);
    if (themeMix < 0.7) {
      drawSpriteCentered(glowIceSprite, -eventMeta.radius * 0.65, -eventMeta.radius * 0.18, eventMeta.radius * 1.45, vis * 0.18 * (1 - themeMix));
    }
    ctx.globalAlpha = vis;
    ctx.drawImage(moonSprite, -spriteSize * 0.5, -spriteSize * 0.5, spriteSize, spriteSize);
    ctx.restore();
  }

  function drawEventBinaryStars(u, revealAlpha, parX, parY) {
    const env = smoothstep(0.0, 0.18, u) * (1 - smoothstep(0.82, 1.0, u));
    const vis = env * revealAlpha * lerp(0.68, 0.22, themeMix);
    if (vis <= 0.004) return;

    const bx = eventMeta.x + parX * 0.50;
    const by = eventMeta.y + parY * 0.50 - smoothScrollProgress * 40;
    const angle = eventMeta.phase0 + u * Math.PI * 1.65;
    const rx = eventMeta.orbitRx;
    const ry = rx * 0.36;
    const cosT = Math.cos(eventMeta.tilt);
    const sinT = Math.sin(eventMeta.tilt);

    const lx = Math.cos(angle) * rx;
    const ly = Math.sin(angle) * ry;
    const s1x = bx + lx * cosT - ly * sinT;
    const s1y = by + lx * sinT + ly * cosT;
    const s2x = bx - (lx * cosT - ly * sinT) * 0.78;
    const s2y = by - (lx * sinT + ly * cosT) * 0.78;

    ctx.save();
    ctx.globalCompositeOperation = themeMix < 0.5 ? 'lighter' : 'source-over';

    // Delicate ionized gas bridge connecting orbiting binary pair
    const bridge = ctx.createLinearGradient(s1x, s1y, s2x, s2y);
    bridge.addColorStop(0, rgba(COL.champagne, vis * 0.18));
    bridge.addColorStop(0.5, rgba(COL.pureWhite, vis * 0.09));
    bridge.addColorStop(1, rgba(COL.iceBlue, vis * 0.18));
    ctx.strokeStyle = bridge;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s1x, s1y);
    ctx.lineTo(s2x, s2y);
    ctx.stroke();

    // Primary Solar-Gold Star
    drawSpriteCentered(glowGoldSprite, s1x, s1y, 52, vis * 0.62);
    drawDiffractionSpikes(s1x, s1y, 44, 1.0, COL.champagne, vis * 0.68);

    // Secondary Ice-Plasma Blue Star
    drawSpriteCentered(glowIceSprite, s2x, s2y, 44, vis * 0.58);
    drawDiffractionSpikes(s2x, s2y, 34, 0.9, COL.iceBlue, vis * 0.62);

    ctx.restore();
  }

  function drawEventComet(u, revealAlpha, parX, parY) {
    const env = smoothstep(0.0, 0.12, u) * (1 - smoothstep(0.86, 1.0, u));
    const vis = env * revealAlpha * lerp(0.76, 0.25, themeMix);
    if (vis <= 0.004) return;

    const p = easeInOutSine(u);
    const hx = lerp(eventMeta.startX, eventMeta.endX, p) + parX * 0.25;
    const hy = lerp(eventMeta.startY, eventMeta.endY, p) + Math.sin(p * Math.PI) * -minDim * 0.06 + parY * 0.25;

    const pPrev = Math.max(0, p - 0.02);
    const px = lerp(eventMeta.startX, eventMeta.endX, pPrev) + parX * 0.25;
    const py = lerp(eventMeta.startY, eventMeta.endY, pPrev) + Math.sin(pPrev * Math.PI) * -minDim * 0.06 + parY * 0.25;
    const dx = hx - px;
    const dy = hy - py;
    const len = Math.max(0.001, Math.hypot(dx, dy));
    const tx = -dx / len;
    const ty = -dy / len;
    const nx = -ty;
    const ny = tx;

    const tailLen = minDim * 0.34;
    ctx.save();
    ctx.globalCompositeOperation = themeMix < 0.5 ? 'lighter' : 'source-over';
    ctx.lineCap = 'round';

    // Wide soft warm champagne-gold dust tail
    const dustX = hx + (tx * tailLen * 0.86 + nx * tailLen * 0.10);
    const dustY = hy + (ty * tailLen * 0.86 + ny * tailLen * 0.10);
    const gDust = ctx.createLinearGradient(hx, hy, dustX, dustY);
    gDust.addColorStop(0, rgba(COL.champagne, vis * 0.44));
    gDust.addColorStop(0.38, rgba(COL.moltenAmber, vis * 0.16));
    gDust.addColorStop(1, rgba(COL.champagne, 0));
    ctx.strokeStyle = gDust;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(dustX, dustY);
    ctx.stroke();

    // Straight razor-thin ice-blue ion tail
    const ionX = hx + tx * tailLen * 1.12;
    const ionY = hy + ty * tailLen * 1.12;
    const gIon = ctx.createLinearGradient(hx, hy, ionX, ionY);
    gIon.addColorStop(0, rgba(COL.iceWhite, vis * 0.72));
    gIon.addColorStop(0.45, rgba(COL.iceBlue, vis * 0.28));
    gIon.addColorStop(1, rgba(COL.iceBlue, 0));
    ctx.strokeStyle = gIon;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(ionX, ionY);
    ctx.stroke();

    // Crisp incandescent nucleus & coma
    drawSpriteCentered(glowIceSprite, hx, hy, 22, vis * 0.62);
    drawSpriteCentered(glowWhiteSprite, hx, hy, 9.5, vis * 0.92);

    ctx.restore();
  }

  function renderActiveCosmosEvent(revealAlpha, parX, parY) {
    if (reducedMotion || eventPhase !== 'active') return;
    const spec = COSMOS_EVENTS[eventIndex];
    const u = clamp(eventTimer / spec.duration, 0, 1);

    if (spec.id === 'planet') drawEventRingedPlanet(u, revealAlpha, parX, parY);
    else if (spec.id === 'supernova') drawEventSupernova(u, revealAlpha, parX, parY);
    else if (spec.id === 'moon') drawEventCrescentMoon(u, revealAlpha, parX, parY);
    else if (spec.id === 'binary') drawEventBinaryStars(u, revealAlpha, parX, parY);
    else if (spec.id === 'comet') drawEventComet(u, revealAlpha, parX, parY);
  }

  /* -------------------------------------------------------------------------
   * STATE 2 — Executive Orbital Hairlines, Starfield & Interactive Pulses
   * ---------------------------------------------------------------------- */
  function drawOrbitalArcs(revealAlpha, parX, parY) {
    if (revealAlpha <= 0.005) return;

    const originX = width * 0.86 + parX * 0.45;
    const originY = height * 0.14 + parY * 0.4 - smoothScrollProgress * 46;
    const arcBase = mixRgb(COL.iceWhite, COL.lightSlate, themeMix);
    const arcGold = mixRgb(COL.solarGold, COL.lightBronze, themeMix);
    const baseOpacity = lerp(0.052, 0.072, themeMix) * revealAlpha;

    ctx.save();
    ctx.lineCap = 'round';

    const specs = [
      { r: minDim * 0.46, start: 0.48 * Math.PI, end: 1.18 * Math.PI, alpha: 1.0, gold: false, speed: 0.042 },
      { r: minDim * 0.72, start: 0.56 * Math.PI, end: 1.08 * Math.PI, alpha: 0.72, gold: true, speed: -0.026 },
      { r: minDim * 1.04, start: 0.62 * Math.PI, end: 1.02 * Math.PI, alpha: 0.46, gold: false, speed: 0.018 }
    ];

    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const drift = reducedMotion ? 0 : Math.sin(clock * 0.12 + i * 1.8) * 0.016 + smoothScrollProgress * 0.045 * (i % 2 === 0 ? 1 : -1);
      const sA = sp.start + drift;
      const eA = sp.end + drift;

      ctx.strokeStyle = rgba(sp.gold ? arcGold : arcBase, baseOpacity * sp.alpha);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(originX, originY, sp.r, sA, eA);
      ctx.stroke();

      if (!reducedMotion) {
        const u = 0.5 + 0.5 * Math.sin(clock * sp.speed + i * 2.1);
        const nodeA = lerp(sA + 0.08, eA - 0.08, u);
        ctx.fillStyle = rgba(sp.gold ? arcGold : arcBase, baseOpacity * 3.6 * sp.alpha);
        ctx.beginPath();
        ctx.arc(originX + Math.cos(nodeA) * sp.r, originY + Math.sin(nodeA) * sp.r, 1.35, 0, TAU);
        ctx.fill();
      }
    }

    const oppX = width * 0.08 - parX * 0.35;
    const oppY = height * 0.94 - parY * 0.3;
    ctx.strokeStyle = rgba(mixRgb(COL.iceBlue, COL.lightSteel, themeMix), baseOpacity * 0.58);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(oppX, oppY, minDim * 0.42, -0.45 * Math.PI, 0.06 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  function updateAndDrawAmbientStars(dt, revealAlpha) {
    if (revealAlpha <= 0.005) return;

    const lensRadius = 185;
    const lensRadiusSq = lensRadius * lensRadius;
    const velStreak = reducedMotion ? 0 : clamp(Math.abs(smoothScrollVelocity) * 0.02, 0, 28);
    const velDir = smoothScrollVelocity >= 0 ? -1 : 1;

    const darkPal = { gold: COL.warmGold, ice: COL.iceWhite, white: COL.pureWhite };
    const lightPal = { gold: COL.lightBronze, ice: COL.lightSteel, white: COL.lightSlate };

    ctx.save();
    ctx.lineCap = 'round';

    for (let i = 0; i < ambientStars.length; i++) {
      const p = ambientStars[i];

      if (!reducedMotion) {
        p.nx += p.vx * dt;
        p.ny += p.vy * dt;
        if (p.nx < -0.04) p.nx += 1.08;
        if (p.nx > 1.04) p.nx -= 1.08;
        if (p.ny < -0.04) p.ny += 1.08;
        if (p.ny > 1.04) p.ny -= 1.08;
      }

      const parallaxShift = p.layer === 0 ? 28 : p.layer === 1 ? 64 : 115;
      const bx = p.nx * width;
      const by = ((p.ny * height - smoothScrollProgress * parallaxShift) % height + height) % height;

      let targetOx = 0;
      let targetOy = 0;

      if (pointerActive && !reducedMotion) {
        const dx = bx - smoothPointerX;
        const dy = by - smoothPointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < lensRadiusSq && distSq > 4) {
          const dist = Math.sqrt(distSq);
          const inf = Math.pow(1 - dist / lensRadius, 1.85) * p.depth;
          const nx = dx / dist;
          const ny = dy / dist;
          targetOx += (nx * 20 - ny * 6.5) * inf;
          targetOy += (ny * 20 + nx * 6.5) * inf;
        }
      }

      for (let j = 0; j < pulses.length; j++) {
        const pw = pulses[j];
        const dx = bx - pw.x;
        const dy = by - pw.y;
        const dist = Math.hypot(dx, dy);
        const band = Math.abs(dist - pw.radius);
        if (band < 36 && dist > 2) {
          const push = (1 - band / 36) * (1 - pw.progress) * 14 * p.depth;
          targetOx += (dx / dist) * push;
          targetOy += (dy / dist) * push;
        }
      }

      const damp = 1 - Math.exp(-dt * 6.5);
      p.ox = lerp(p.ox, targetOx, damp);
      p.oy = lerp(p.oy, targetOy, damp);

      const x = bx + p.ox;
      const y = by + p.oy;

      const twinkle = reducedMotion ? 0.82 : 0.70 + 0.30 * Math.sin(clock * p.phaseSpeed + p.phase);
      const rgb = mixRgb(darkPal[p.colorKind], lightPal[p.colorKind], themeMix);
      const alpha = p.baseAlpha * twinkle * revealAlpha * lerp(0.95, 0.44, themeMix);
      if (alpha <= 0.01) continue;

      const streakLen = velStreak * p.depth;
      if (streakLen > 1.3) {
        const yTail = y - velDir * streakLen;
        const g = ctx.createLinearGradient(x, yTail, x, y);
        g.addColorStop(0, rgba(rgb, 0));
        g.addColorStop(1, rgba(rgb, Math.min(1, alpha * 1.15)));
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(0.6, p.size * 0.82);
        ctx.beginPath();
        ctx.moveTo(x, yTail);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        if (p.sparkle && themeMix < 0.5 && alpha > 0.28) {
          drawSpriteCentered(
            p.colorKind === 'gold' ? glowGoldSprite : glowIceSprite,
            x,
            y,
            p.size * 4.2,
            alpha * 0.36
          );
          drawDiffractionSpikes(x, y, p.size * 5.2, 0.7, rgb, alpha * 0.42);
        }
        ctx.fillStyle = rgba(rgb, alpha);
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, TAU);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function updateAndDrawPulses(dt) {
    if (pulses.length === 0) return;
    const primaryRgb = mixRgb(COL.solarGold, COL.lightBronze, themeMix);
    const secondaryRgb = mixRgb(COL.iceBlue, COL.lightSlate, themeMix);

    ctx.save();
    for (let i = pulses.length - 1; i >= 0; i--) {
      const pw = pulses[i];
      pw.elapsed += dt;
      pw.progress = clamp(pw.elapsed / pw.duration, 0, 1);
      if (pw.progress >= 1) {
        pulses.splice(i, 1);
        continue;
      }

      const eased = easeOutCubic(pw.progress);
      pw.radius = lerp(6, pw.maxRadius, eased);
      const fade = Math.pow(1 - pw.progress, 1.85) * lerp(0.54, 0.40, themeMix);

      ctx.strokeStyle = rgba(primaryRgb, fade);
      ctx.lineWidth = lerp(1.35, 0.65, eased);
      ctx.beginPath();
      ctx.arc(pw.x, pw.y, pw.radius, 0, TAU);
      ctx.stroke();

      const echoR = pw.radius - 16 * eased;
      if (echoR > 2) {
        ctx.strokeStyle = rgba(secondaryRgb, fade * 0.52);
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(pw.x, pw.y, echoR, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderAmbientFrame(dt) {
    // Stagger lazy offscreen celestial sprite generation (1 per frame, zero stutter)
    if (lazyBuildStage < 5) {
      stepLazyCelestialBuild();
    }

    themeMix = lerp(themeMix, targetThemeMix, 1 - Math.exp(-dt * 5.2));
    smoothScrollProgress = lerp(smoothScrollProgress, scrollProgress, 1 - Math.exp(-dt * 6.0));
    smoothScrollVelocity = lerp(smoothScrollVelocity, scrollVelocity, 1 - Math.exp(-dt * 7.5));
    scrollVelocity *= Math.exp(-dt * 9.0);

    const pStep = 1 - Math.exp(-dt * 5.5);
    smoothPointerX = lerp(smoothPointerX, pointerX, pStep);
    smoothPointerY = lerp(smoothPointerY, pointerY, pStep);

    if (ambientReveal < 1) {
      ambientReveal = clamp(ambientReveal + dt / AMBIENT_FADE_DURATION, 0, 1);
    }
    const revealAlpha = easeOutCubic(ambientReveal);

    advanceCosmosEvent(dt);

    // Base velvety void (#030406) / titanium pearl (#f5f6f8)
    const bgRgb = mixRgb(COL.voidDark, COL.pearlLight, themeMix);
    ctx.fillStyle = rgba(bgRgb, 1);
    ctx.fillRect(0, 0, width, height);

    const parX = (smoothPointerX - centerX) * 0.04;
    const parY = (smoothPointerY - centerY) * 0.035;

    // Whisper-soft ambient horizon glows (upper-right champagne-gold + lower-left ice-plasma)
    const goldColor = mixRgb(COL.solarGold, COL.lightBronze, themeMix);
    const goldAlpha = lerp(0.072, 0.064, themeMix) * revealAlpha;
    const g1 = ctx.createRadialGradient(
      width * 0.82 + parX,
      height * (0.14 - smoothScrollProgress * 0.12) + parY,
      0,
      width * 0.82 + parX,
      height * (0.14 - smoothScrollProgress * 0.12) + parY,
      Math.max(width, height) * 0.62
    );
    g1.addColorStop(0, rgba(goldColor, goldAlpha));
    g1.addColorStop(0.42, rgba(goldColor, goldAlpha * 0.30));
    g1.addColorStop(1, rgba(goldColor, 0));
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const iceColor = mixRgb(COL.iceBlue, COL.lightSteel, themeMix);
    const iceAlpha = lerp(0.054, 0.050, themeMix) * revealAlpha;
    const g2 = ctx.createRadialGradient(
      width * 0.14 - parX * 0.7,
      height * (0.86 - smoothScrollProgress * 0.18) - parY * 0.6,
      0,
      width * 0.14 - parX * 0.7,
      height * (0.86 - smoothScrollProgress * 0.18) - parY * 0.6,
      Math.max(width, height) * 0.56
    );
    g2.addColorStop(0, rgba(iceColor, iceAlpha));
    g2.addColorStop(0.48, rgba(iceColor, iceAlpha * 0.25));
    g2.addColorStop(1, rgba(iceColor, 0));
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    // Subtle deep edge vignette in dark mode
    if (themeMix < 0.92) {
      const vig = ctx.createRadialGradient(centerX, centerY, minDim * 0.30, centerX, centerY, maxRadius * 1.06);
      vig.addColorStop(0, 'rgba(3,4,6,0)');
      vig.addColorStop(1, rgba(COL.voidDark, 0.44 * (1 - themeMix)));
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }

    // 3-layer twinkling parallax starfield
    updateAndDrawAmbientStars(dt, revealAlpha);

    // Sequential ONE-BY-ONE celestial event showcase (subtle behind frosted glass UI)
    renderActiveCosmosEvent(revealAlpha, parX, parY);

    // Executive hairline orbital arcs
    drawOrbitalArcs(revealAlpha, parX, parY);

    // Click pulse rings
    updateAndDrawPulses(dt);

    // Optional soft residual flash after manual Escape skip
    if (flashSkipFade > 0.004) {
      ctx.fillStyle = rgba(COL.flashIvory, flashSkipFade);
      ctx.fillRect(0, 0, width, height);
      flashSkipFade = Math.max(0, flashSkipFade - dt * 4.5);
    }

    if (themeMix < 0.75) {
      drawSubtleGrain(0.13 * (1 - themeMix));
    }
  }

  /* -------------------------------------------------------------------------
   * Main Animation Loop
   * ---------------------------------------------------------------------- */
  function tick(ts) {
    rafId = global.requestAnimationFrame(tick);
    if (!ctx) return;

    if (!lastTs) lastTs = ts;
    const rawDt = (ts - lastTs) * 0.001;
    lastTs = ts;
    const dt = clamp(rawDt, 0.001, 0.05);
    clock += dt;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (launching) {
      renderLaunchFrame(dt);
    } else {
      renderAmbientFrame(dt);
    }
  }

  function startLoop() {
    if (rafId !== null) return;
    lastTs = 0;
    rafId = global.requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------------
   * DOM Event Wiring
   * ---------------------------------------------------------------------- */
  function isInteractiveTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(target.closest('a, button, input, textarea, select, label, [role="button"], [data-no-pulse]'));
  }

  function bindEvents() {
    global.addEventListener('resize', resize, { passive: true });

    global.addEventListener(
      'pointermove',
      function (e) {
        pointerActive = true;
        pointerX = e.clientX;
        pointerY = e.clientY;
      },
      { passive: true }
    );

    global.addEventListener(
      'pointerleave',
      function () {
        pointerActive = false;
      },
      { passive: true }
    );

    global.addEventListener(
      'pointerdown',
      function (e) {
        if (launching || reducedMotion) return;
        if (e.button !== 0) return;
        if (isInteractiveTarget(e.target)) return;
        api.pulse(e.clientX, e.clientY);
      },
      { passive: true }
    );

    global.addEventListener('keydown', function (e) {
      if (launching && e.key === 'Escape') {
        api.skipLaunch();
      }
    });

    if (global.matchMedia) {
      motionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotion = motionQuery.matches;
      const onMotionChange = function (e) {
        reducedMotion = Boolean(e.matches);
        if (reducedMotion && launching) {
          api.skipLaunch();
        }
      };
      if (typeof motionQuery.addEventListener === 'function') {
        motionQuery.addEventListener('change', onMotionChange);
      } else if (typeof motionQuery.addListener === 'function') {
        motionQuery.addListener(onMotionChange);
      }
    }
  }

  function attachCanvas() {
    if (canvas) return true;
    const el = document.getElementById('vfx-canvas');
    if (!el) return false;
    canvas = el;
    ctx = canvas.getContext('2d', { alpha: true, desynchronized: true }) || canvas.getContext('2d');
    if (!ctx) return false;

    initLaunchSprites();
    resize();
    startLoop();
    return true;
  }

  /* -------------------------------------------------------------------------
   * Public API
   * ---------------------------------------------------------------------- */
  const api = {
    __initialized: true,
    onLaunchComplete: null,

    triggerLaunch: function () {
      attachCanvas();

      if (reducedMotion) {
        launching = false;
        launchTime = T_LAUNCH_END;
        ambientReveal = 1;
        launchEventFired = false;
        global.setTimeout(function () {
          emitLaunchComplete(true);
        }, 0);
        return;
      }

      resetWarpStars();
      pulses.length = 0;
      launching = true;
      launchTime = 0;
      launchEventFired = false;
      flashSkipFade = 0;
      ambientReveal = 0;
      eventIndex = 0;
      eventPhase = 'gap';
      eventTimer = 0.55; // First celestial event (Ringed Planet) gracefully enters ~1.3s after unveil
      startLoop();
    },

    skipLaunch: function () {
      if (!launching && launchEventFired) return;
      const wasLaunching = launching;
      launching = false;
      launchTime = T_LAUNCH_END;
      ambientReveal = 1;
      flashSkipFade = wasLaunching && !reducedMotion ? 0.14 : 0;
      eventIndex = 0;
      eventPhase = 'gap';
      eventTimer = 0.9;
      emitLaunchComplete(true);
    },

    setTheme: function (isLight) {
      targetThemeMix = isLight ? 1 : 0;
      if (!launching && reducedMotion) {
        themeMix = targetThemeMix;
      }
    },

    onScroll: function (progress, velocity) {
      if (typeof progress === 'number' && isFinite(progress)) {
        scrollProgress = clamp(progress, 0, 1);
      }
      if (typeof velocity === 'number' && isFinite(velocity)) {
        scrollVelocity = clamp(velocity, -2200, 2200);
      }
    },

    isLaunching: function () {
      return launching;
    },

    pulse: function (x, y) {
      if (reducedMotion || launching) return;
      const px = typeof x === 'number' && isFinite(x) ? x : centerX;
      const py = typeof y === 'number' && isFinite(y) ? y : centerY;
      pulses.push({
        x: px,
        y: py,
        radius: 6,
        maxRadius: Math.min(280, Math.max(180, minDim * 0.32)),
        elapsed: 0,
        duration: 0.96,
        progress: 0
      });
      if (pulses.length > 6) {
        pulses.shift();
      }
    }
  };

  /* -------------------------------------------------------------------------
   * Bootstrap
   * ---------------------------------------------------------------------- */
  initPools();
  bindEvents();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachCanvas, { once: true });
  } else {
    attachCanvas();
  }

  global.SingularityEngine = api;
})(window);
