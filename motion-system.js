/* ============================================================================
   MOTION SYSTEM — "SINGULARITY NOIR & SOLAR PLATINUM"
   Choreography, Ultra-Silky Lenis Scroll, Telemetry & Micro-Interactions
   Native OS Cursor Preserved 100% (Zero Custom Cursor Injection)
   Palette: Void #030406 · Titanium #f4f6fa · Solar Gold #f2b866 · Plasma #7cc4ff
   ============================================================================ */
(() => {
  'use strict';

  const CHAPTERS = [
    { id: 'home', label: '00 / INTRO' },
    { id: 'about', label: '01 / PROFILE' },
    { id: 'skills', label: '02 / STACK' },
    { id: 'projects', label: '03 / WORK' },
    { id: 'experience', label: '04 / JOURNEY' },
    { id: 'certifications', label: '05 / CREDENTIALS' },
    { id: 'contact', label: '06 / CONTACT' }
  ];

  const HEADER_OFFSET = -72;
  const MAX_TILT_DEG = 5.5;
  const MAX_MAG_PX = 10;
  const MAX_SKEW_DEG = 3.0;
  const LAUNCH_FALLBACK_MS = 5200;

  const REDUCED_QUERY = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FINE_POINTER_QUERY = window.matchMedia('(hover: hover) and (pointer: fine)');

  const isReducedMotion = () => REDUCED_QUERY.matches;
  const hasFinePointer = () => FINE_POINTER_QUERY.matches;

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  let initialized = false;
  let lenis = null;
  let tickerBound = false;
  let heroPlayed = false;
  let heroFallbackTimer = null;
  let marqueeQuickSkews = [];
  let marqueeSettleTimer = null;
  let lastNativeScrollY = window.scrollY || 0;
  let lastNativeScrollTime = performance.now();

  // Track one-shot choreography states so jump-scroll and ScrollTrigger never conflict
  let revealsCache = [];
  let skillBarsTriggered = false;
  let langBarsTriggered = false;
  let heatmapTriggered = false;
  let ringsTriggered = false;
  const triggeredCounters = new WeakSet();

  /* --------------------------------------------------------------------------
     1. ULTRA-SILKY LENIS SMOOTH SCROLL + GSAP TICKER SYNC
     -------------------------------------------------------------------------- */
  const SMOOTH_EASE = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

  function initLenis() {
    if (lenis || isReducedMotion()) return lenis;
    if (typeof window.Lenis !== 'function') return null;

    try {
      lenis = new window.Lenis({
        duration: 1.38,
        easing: SMOOTH_EASE,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.90,
        touchMultiplier: 1.5
      });
    } catch (_) {
      lenis = null;
      return null;
    }

    const gsapRef = window.gsap;
    const stRef = window.ScrollTrigger;

    if (stRef && typeof stRef.update === 'function') {
      lenis.on('scroll', stRef.update);
    }

    if (gsapRef && gsapRef.ticker) {
      if (!tickerBound) {
        tickerBound = true;
        gsapRef.ticker.add((time) => {
          if (lenis) lenis.raf(time * 1000);
        });
        gsapRef.ticker.lagSmoothing(0);
      }
    } else {
      const rafLoop = (time) => {
        if (lenis) lenis.raf(time);
        requestAnimationFrame(rafLoop);
      };
      requestAnimationFrame(rafLoop);
    }

    lenis.on('scroll', (e) => {
      const progress = clamp(
        typeof e.progress === 'number' ? e.progress : getNativeProgress(),
        0,
        1
      );
      const velocity = typeof e.velocity === 'number' ? e.velocity : 0;
      handleScrollTelemetry(progress, velocity);
    });

    return lenis;
  }

  function getNativeProgress() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    return clamp((window.scrollY || doc.scrollTop || 0) / max, 0, 1);
  }

  function getDocTop(el) {
    if (!el) return 0;
    return el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
  }

  function resolveScrollTargetY(target, offset) {
    if (typeof target === 'number') {
      return Math.max(0, target + offset);
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return null;
    return Math.max(0, getDocTop(el) + offset);
  }

  function scrollTo(target, options = {}) {
    const isNumeric = typeof target === 'number';
    const el = isNumeric ? null : (typeof target === 'string' ? document.querySelector(target) : target);
    const offset = typeof options.offset === 'number' ? options.offset : (isNumeric ? 0 : HEADER_OFFSET);
    const immediate = Boolean(options.immediate);
    const duration = immediate ? 0 : (typeof options.duration === 'number' ? options.duration : 1.28);

    const targetY = resolveScrollTargetY(target, offset);
    if (targetY !== null) {
      revealUpToY(targetY, { immediate, animateViewport: !immediate });
    }

    if (lenis && !isReducedMotion()) {
      lenis.scrollTo(el === null ? target : el, {
        offset,
        duration,
        immediate,
        easing: options.easing || SMOOTH_EASE,
        onComplete: () => {
          if (targetY !== null) revealUpToY(targetY, { immediate: false, animateViewport: true });
          if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
            window.ScrollTrigger.update();
          }
          if (typeof options.onComplete === 'function') options.onComplete();
        }
      });
      return;
    }

    if (targetY !== null) {
      window.scrollTo({
        top: targetY,
        behavior: immediate || isReducedMotion() ? 'auto' : 'smooth'
      });
    }
    if (typeof options.onComplete === 'function') options.onComplete();
  }

  /* --------------------------------------------------------------------------
     2. SMOOTH ANCHOR NAVIGATION (With Instant Jump-Scroll Visibility)
     -------------------------------------------------------------------------- */
  function initAnchorNavigation() {
    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      scrollTo(target, { offset: HEADER_OFFSET, duration: 1.32 });

      // Keep URL hash cleanly updated without native jarring jump
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', href);
      }
    });

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash;
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      const targetY = Math.max(0, getDocTop(target) + HEADER_OFFSET);
      revealUpToY(targetY, { immediate: false, animateViewport: true });
    });
  }

  /* --------------------------------------------------------------------------
     3. CHAPTER SCROLL TELEMETRY UPDATER
     -------------------------------------------------------------------------- */
  const telemetryNodes = {
    railFill: null,
    railDot: null,
    railPct: null,
    railChapter: null,
    progressBar: null,
    navbar: null,
    navLinks: [],
    chapters: []
  };

  function cacheTelemetryNodes() {
    telemetryNodes.railFill = document.getElementById('rail-fill');
    telemetryNodes.railDot = document.getElementById('rail-dot');
    telemetryNodes.railPct = document.getElementById('rail-pct');
    telemetryNodes.railChapter = document.getElementById('rail-chapter');
    telemetryNodes.progressBar = document.getElementById('scroll-progress');
    telemetryNodes.navbar = document.getElementById('navbar');
    telemetryNodes.navLinks = Array.from(document.querySelectorAll('.nav-link'));
    telemetryNodes.chapters = CHAPTERS.map((c) => ({
      ...c,
      el: document.getElementById(c.id)
    })).filter((c) => Boolean(c.el));
  }

  function resolveActiveChapter(scrollY) {
    const marker = scrollY + Math.min(280, window.innerHeight * 0.34);
    let active = telemetryNodes.chapters[0] || CHAPTERS[0];

    for (let i = 0; i < telemetryNodes.chapters.length; i++) {
      const ch = telemetryNodes.chapters[i];
      if (ch.el.offsetTop <= marker) active = ch;
    }

    const atBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
    if (atBottom && telemetryNodes.chapters.length) {
      active = telemetryNodes.chapters[telemetryNodes.chapters.length - 1];
    }

    return active;
  }

  function handleScrollTelemetry(progress, velocity) {
    const p = clamp(progress, 0, 1);
    const pctNum = Math.round(p * 100);
    const pctStr = (p * 100).toFixed(2) + '%';
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (telemetryNodes.railFill) telemetryNodes.railFill.style.height = pctStr;
    if (telemetryNodes.railDot) telemetryNodes.railDot.style.top = pctStr;
    if (telemetryNodes.railPct) telemetryNodes.railPct.textContent = String(pctNum).padStart(2, '0') + '%';
    if (telemetryNodes.progressBar) telemetryNodes.progressBar.style.width = pctStr;
    if (telemetryNodes.navbar) telemetryNodes.navbar.classList.toggle('scrolled', scrollY > 36);

    const active = resolveActiveChapter(scrollY);
    if (active) {
      if (telemetryNodes.railChapter) telemetryNodes.railChapter.textContent = active.label;
      const targetHref = '#' + active.id;
      for (let i = 0; i < telemetryNodes.navLinks.length; i++) {
        const link = telemetryNodes.navLinks[i];
        link.classList.toggle('active', link.getAttribute('href') === targetHref);
      }
    }

    // Safety net: ensure nothing scrolled past is ever left hidden at opacity: 0
    if (revealsCache.length > 0 && Math.abs(velocity) > 0.01) {
      revealPassedAbove(scrollY - 120);
    }

    if (window.SingularityEngine && typeof window.SingularityEngine.onScroll === 'function') {
      try {
        window.SingularityEngine.onScroll(p, velocity);
      } catch (_) {}
    }

    updateMarqueeVelocitySkew(velocity);
  }

  function initNativeScrollFallback() {
    window.addEventListener('scroll', () => {
      if (lenis) return;
      const now = performance.now();
      const sy = window.scrollY || 0;
      const dt = Math.max(8, now - lastNativeScrollTime);
      const velocity = ((sy - lastNativeScrollY) / dt) * 16;
      lastNativeScrollY = sy;
      lastNativeScrollTime = now;
      handleScrollTelemetry(getNativeProgress(), velocity);
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     4. HERO KINETIC ENTRANCE (Waits Cleanly for Black-Hole Launch)
     -------------------------------------------------------------------------- */
  function revealHeroInstant() {
    const nodes = document.querySelectorAll('.hero-name .line-inner, .hero-anim, .hero-rule, .hairline-draw, [data-rule-draw]');
    nodes.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.visibility = 'visible';
    });
  }

  function playHeroEntrance() {
    if (heroPlayed) return;
    heroPlayed = true;
    if (heroFallbackTimer) {
      clearTimeout(heroFallbackTimer);
      heroFallbackTimer = null;
    }

    const gsapRef = window.gsap;
    if (!gsapRef || isReducedMotion()) {
      revealHeroInstant();
      return;
    }

    const nameLines = document.querySelectorAll('.hero-name .line-inner');
    const animItems = document.querySelectorAll('.hero-anim');
    const rules = document.querySelectorAll('.hero-rule, .hairline-draw, [data-rule-draw]');

    const tl = gsapRef.timeline({
      defaults: { overwrite: 'auto' }
    });

    if (nameLines.length) {
      tl.fromTo(
        nameLines,
        { yPercent: 112, opacity: 0.001 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.96,
          stagger: 0.085,
          ease: 'expo.out',
          clearProps: 'transform,opacity'
        },
        0
      );
    }

    if (rules.length) {
      tl.fromTo(
        rules,
        { scaleX: 0, transformOrigin: 'left center', opacity: 0.85 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.92,
          stagger: 0.07,
          ease: 'expo.out',
          clearProps: 'transform,opacity'
        },
        0.12
      );
    }

    if (animItems.length) {
      tl.fromTo(
        animItems,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        },
        0.16
      );
    }
  }

  function bindHeroEntranceTrigger() {
    if (isReducedMotion() || !window.gsap) {
      heroPlayed = true;
      revealHeroInstant();
      return;
    }

    window.addEventListener('launch:complete', playHeroEntrance, { once: true });
    document.addEventListener('launch:complete', playHeroEntrance, { once: true });

    // Wait cleanly for the ~4.3s relativistic black-hole launch when body.is-launching is active
    const isLaunching = document.body && document.body.classList.contains('is-launching');
    const preloader = document.querySelector('#preloader, #launch-screen, .preloader, .launch-screen');
    const preloaderActive = preloader &&
      window.getComputedStyle(preloader).display !== 'none' &&
      window.getComputedStyle(preloader).opacity !== '0';
    const fallbackMs = isLaunching ? LAUNCH_FALLBACK_MS : (preloaderActive ? 3600 : 850);

    heroFallbackTimer = setTimeout(playHeroEntrance, fallbackMs);
  }

  /* --------------------------------------------------------------------------
     5. SPECULAR SPOTLIGHT BORDER & SURFACE SHEEN
     -------------------------------------------------------------------------- */
  function initSpotlightCards() {
    document.addEventListener('pointermove', (e) => {
      const card = e.target && e.target.closest ? e.target.closest('.spot-card') : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     6. GENTLE ELASTIC MAGNETIC BUTTONS & SUBTLE 3D TILT (Event-Delegated)
     -------------------------------------------------------------------------- */
  function initMagneticAndTilt() {
    if (!hasFinePointer() || isReducedMotion() || !window.gsap) return;
    const gsapRef = window.gsap;

    let activeMag = null;
    let activeTilt = null;

    document.addEventListener('pointermove', (e) => {
      // Gentle magnetic button tracking
      const magEl = e.target && e.target.closest ? e.target.closest('.magnetic') : null;
      if (activeMag && activeMag !== magEl) {
        gsapRef.to(activeMag, { x: 0, y: 0, duration: 0.54, ease: 'elastic.out(1, 0.58)', overwrite: 'auto' });
      }
      activeMag = magEl;
      if (magEl) {
        const r = magEl.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width * 0.5)) * 0.20, -MAX_MAG_PX, MAX_MAG_PX);
        const dy = clamp((e.clientY - (r.top + r.height * 0.5)) * 0.20, -MAX_MAG_PX, MAX_MAG_PX);
        gsapRef.to(magEl, { x: dx, y: dy, duration: 0.28, ease: 'power3.out', overwrite: 'auto' });
      }

      // Subtle precision 3D tilt tracking
      const tiltEl = e.target && e.target.closest ? e.target.closest('[data-tilt]') : null;
      if (activeTilt && activeTilt !== tiltEl) {
        gsapRef.to(activeTilt, { rotateX: 0, rotateY: 0, duration: 0.65, ease: 'power4.out', overwrite: 'auto' });
      }
      activeTilt = tiltEl;
      if (tiltEl) {
        const max = Math.min(parseFloat(tiltEl.dataset.tilt) || 4.2, MAX_TILT_DEG);
        const r = tiltEl.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        gsapRef.to(tiltEl, {
          rotateY: px * max * 2,
          rotateX: -py * max * 2,
          transformPerspective: 1100,
          duration: 0.34,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      if (activeMag) {
        gsapRef.to(activeMag, { x: 0, y: 0, duration: 0.54, ease: 'elastic.out(1, 0.58)', overwrite: 'auto' });
        activeMag = null;
      }
      if (activeTilt) {
        gsapRef.to(activeTilt, { rotateX: 0, rotateY: 0, duration: 0.65, ease: 'power4.out', overwrite: 'auto' });
        activeTilt = null;
      }
    });
  }

  /* --------------------------------------------------------------------------
     7. SCROLL-TRIGGERED CHOREOGRAPHIES & DATA VISUALIZATION ANIMATORS
     -------------------------------------------------------------------------- */
  function splitScrubStatement() {
    const scrubEl = document.getElementById('scrub-statement');
    if (!scrubEl) return null;
    if (scrubEl.querySelector('.scrub-word')) return scrubEl;

    const accentWords = new Set([
      'Python,', 'Java,', 'JavaScript,', 'React,', 'modern', 'web', 'alive.',
      'precision,', 'systems,', 'velocity,', 'craft.', 'interfaces', 'software'
    ]);
    const raw = scrubEl.textContent.trim();
    if (!raw) return null;

    scrubEl.innerHTML = raw.split(/\s+/).map((word) => {
      const cls = accentWords.has(word) ? 'scrub-word is-accent' : 'scrub-word';
      return `<span class="${cls}">${word}</span>`;
    }).join(' ');
    return scrubEl;
  }

  function formatCounterValue(el, value) {
    const decimals = parseInt(el.dataset.decimals || '0', 10) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
    el.textContent = `${prefix}${formatted}${suffix}`;
  }

  function normalizePercent(raw) {
    const s = String(raw || '0%').trim();
    if (/%$/.test(s)) return s;
    const num = parseFloat(s);
    return Number.isFinite(num) ? `${num}%` : '0%';
  }

  function getLangTargetWidth(bar) {
    if (!bar.dataset.width) {
      const inlineW = bar.style.width || '';
      bar.dataset.width = inlineW ? normalizePercent(inlineW) : normalizePercent(bar.dataset.value || '0%');
    }
    return normalizePercent(bar.dataset.width);
  }

  function getRingMetrics(el) {
    if (el.__msRingMetrics) return el.__msRingMetrics;

    let circ = 0;
    const dashAttr = parseFloat(el.getAttribute('stroke-dasharray') || el.style.strokeDasharray || '');
    const rAttr = parseFloat(el.getAttribute('r') || '');

    if (Number.isFinite(dashAttr) && dashAttr > 0) {
      circ = dashAttr;
    } else if (Number.isFinite(rAttr) && rAttr > 0) {
      circ = 2 * Math.PI * rAttr;
    } else if (typeof el.getTotalLength === 'function') {
      try {
        circ = el.getTotalLength();
      } catch (_) {}
    }
    if (!Number.isFinite(circ) || circ <= 0) circ = 2 * Math.PI * 20;

    let targetOffset = 0;
    if (el.dataset.targetOffset !== undefined && el.dataset.targetOffset !== '') {
      targetOffset = parseFloat(el.dataset.targetOffset);
    } else if (el.dataset.offset !== undefined && el.dataset.offset !== '') {
      targetOffset = parseFloat(el.dataset.offset);
    } else if (el.dataset.pct !== undefined || el.dataset.percent !== undefined || el.dataset.value !== undefined) {
      const rawPct = parseFloat(el.dataset.pct ?? el.dataset.percent ?? el.dataset.value) || 0;
      targetOffset = circ * (1 - clamp(rawPct / 100, 0, 1));
    } else {
      const rawOffset = el.getAttribute('stroke-dashoffset') ?? el.style.strokeDashoffset ?? '';
      const parsed = parseFloat(rawOffset);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed < circ) {
        targetOffset = parsed;
      }
    }

    if (!Number.isFinite(targetOffset)) targetOffset = 0;

    const metrics = { circ, targetOffset: clamp(targetOffset, 0, circ) };
    el.__msRingMetrics = metrics;
    return metrics;
  }

  function animateCounter(el, immediate = false) {
    if (!el || triggeredCounters.has(el)) return;
    triggeredCounters.add(el);
    const target = parseFloat(el.dataset.target || '0') || 0;
    const gsapRef = window.gsap;

    if (immediate || isReducedMotion() || !gsapRef) {
      formatCounterValue(el, target);
      return;
    }

    const proxy = { v: 0 };
    gsapRef.to(proxy, {
      v: target,
      duration: 1.35,
      ease: 'power3.out',
      onUpdate: () => formatCounterValue(el, proxy.v),
      onComplete: () => formatCounterValue(el, target)
    });
  }

  function animateSkillBars(immediate = false) {
    if (skillBarsTriggered) return;
    const bars = Array.from(document.querySelectorAll('.skill-fill'));
    if (!bars.length) return;
    skillBarsTriggered = true;

    const gsapRef = window.gsap;
    if (immediate || isReducedMotion() || !gsapRef) {
      bars.forEach((bar) => {
        bar.style.width = normalizePercent(bar.dataset.width || bar.dataset.value || '0%');
      });
      return;
    }

    bars.forEach((bar, i) => {
      const targetWidth = normalizePercent(bar.dataset.width || bar.dataset.value || '0%');
      gsapRef.to(bar, {
        width: targetWidth,
        duration: 1.08,
        delay: Math.min(i * 0.04, 0.48),
        ease: 'expo.out',
        overwrite: 'auto'
      });
    });
  }

  function animateLangBars(immediate = false) {
    if (langBarsTriggered) return;
    const bars = Array.from(document.querySelectorAll('.lang-fill'));
    if (!bars.length) return;
    langBarsTriggered = true;

    const gsapRef = window.gsap;
    if (immediate || isReducedMotion() || !gsapRef) {
      bars.forEach((bar) => {
        bar.style.width = getLangTargetWidth(bar);
      });
      return;
    }

    bars.forEach((bar, i) => {
      const targetWidth = getLangTargetWidth(bar);
      gsapRef.fromTo(
        bar,
        { width: '0%' },
        {
          width: targetWidth,
          duration: 1.18,
          delay: i * 0.09,
          ease: 'expo.out',
          overwrite: 'auto'
        }
      );
    });
  }

  function animateHeatmapWave(immediate = false) {
    if (heatmapTriggered) return;
    const cells = Array.from(document.querySelectorAll('.gh-cell'));
    if (!cells.length) return;
    heatmapTriggered = true;

    const gsapRef = window.gsap;
    if (immediate || isReducedMotion() || !gsapRef) {
      cells.forEach((cell) => {
        cell.style.opacity = '1';
        cell.style.transform = 'none';
      });
      return;
    }

    gsapRef.fromTo(
      cells,
      { opacity: 0, scale: 0.3, transformOrigin: 'center center' },
      {
        opacity: 1,
        scale: 1,
        duration: 0.44,
        ease: 'power2.out',
        stagger: { from: 'start', grid: [5, 24], amount: 0.7 },
        clearProps: 'transform,opacity',
        overwrite: 'auto'
      }
    );
  }

  function animateRingGauges(immediate = false) {
    if (ringsTriggered) return;
    const rings = Array.from(document.querySelectorAll('.ring-progress'));
    if (!rings.length) return;
    ringsTriggered = true;

    const gsapRef = window.gsap;
    rings.forEach((el, i) => {
      const { circ, targetOffset } = getRingMetrics(el);
      el.style.strokeDasharray = String(circ);

      if (immediate || isReducedMotion() || !gsapRef) {
        el.style.strokeDashoffset = String(targetOffset);
        return;
      }

      gsapRef.fromTo(
        el,
        { strokeDashoffset: circ },
        {
          strokeDashoffset: targetOffset,
          duration: 1.42,
          delay: i * 0.1,
          ease: 'power3.out',
          overwrite: 'auto'
        }
      );
    });
  }

  function revealElement(el, immediate = false) {
    if (!el || el.dataset.msRevealed === '1') return;
    el.dataset.msRevealed = '1';

    const gsapRef = window.gsap;
    if (immediate || isReducedMotion() || !gsapRef) {
      if (gsapRef) gsapRef.killTweensOf(el);
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    gsapRef.to(el, {
      y: 0,
      opacity: 1,
      duration: 0.74,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      overwrite: 'auto'
    });
  }

  function revealPassedAbove(cutoffY) {
    if (!revealsCache.length) return;
    const remaining = [];
    for (let i = 0; i < revealsCache.length; i++) {
      const el = revealsCache[i];
      if (el.dataset.msRevealed === '1') continue;
      if (getDocTop(el) <= cutoffY) {
        revealElement(el, true);
      } else {
        remaining.push(el);
      }
    }
    revealsCache = remaining;
  }

  function revealUpToY(targetScrollY, options = {}) {
    const immediate = Boolean(options.immediate);
    const animateViewport = options.animateViewport !== false;
    const vh = window.innerHeight || 900;
    const aboveCut = targetScrollY - 60;
    const viewCut = targetScrollY + vh + 120;

    // 1. Reveal all .reveal elements at or above the target viewport immediately/cleanly
    if (revealsCache.length) {
      const remaining = [];
      for (let i = 0; i < revealsCache.length; i++) {
        const el = revealsCache[i];
        if (el.dataset.msRevealed === '1') continue;
        const top = getDocTop(el);
        if (top <= aboveCut) {
          revealElement(el, true);
        } else if (top <= viewCut) {
          revealElement(el, immediate || !animateViewport);
        } else {
          remaining.push(el);
        }
      }
      revealsCache = remaining;
    }

    // 2. Ensure data-viz & counters at or above the target viewport trigger cleanly
    if (!ringsTriggered) {
      const ringTrigger = document.querySelector('.stats-bento') || document.querySelector('.ring-progress');
      if (ringTrigger && getDocTop(ringTrigger) <= viewCut) {
        animateRingGauges(immediate || getDocTop(ringTrigger) <= aboveCut);
      }
    }
    if (!skillBarsTriggered) {
      const skillsTrigger = document.getElementById('skills-grid') || document.getElementById('skills') || document.querySelector('.skill-fill');
      if (skillsTrigger && getDocTop(skillsTrigger) <= viewCut) {
        animateSkillBars(immediate || getDocTop(skillsTrigger) <= aboveCut);
      }
    }
    if (!heatmapTriggered) {
      const ghTrigger = document.getElementById('gh-heatmap') || document.getElementById('certifications');
      if (ghTrigger && getDocTop(ghTrigger) <= viewCut) {
        animateHeatmapWave(immediate || getDocTop(ghTrigger) <= aboveCut);
      }
    }
    if (!langBarsTriggered) {
      const langTrigger = document.getElementById('certifications') || document.querySelector('.lang-fill');
      if (langTrigger && getDocTop(langTrigger) <= viewCut) {
        animateLangBars(immediate || getDocTop(langTrigger) <= aboveCut);
      }
    }
    document.querySelectorAll('.counter').forEach((counterEl) => {
      if (triggeredCounters.has(counterEl)) return;
      const top = getDocTop(counterEl);
      if (top <= viewCut) {
        animateCounter(counterEl, immediate || top <= aboveCut);
      }
    });
  }

  function revealScrollContentStatic() {
    document.querySelectorAll('.reveal').forEach((el) => {
      el.dataset.msRevealed = '1';
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    revealsCache = [];

    document.querySelectorAll('.scrub-word').forEach((w) => {
      w.style.opacity = '1';
    });

    const timelineFill = document.getElementById('timeline-fill');
    if (timelineFill) {
      timelineFill.style.transform = 'scaleY(1)';
      timelineFill.style.transformOrigin = 'top center';
    }

    animateSkillBars(true);
    animateLangBars(true);
    animateHeatmapWave(true);
    animateRingGauges(true);

    document.querySelectorAll('.counter').forEach((el) => animateCounter(el, true));
  }

  function initMarqueeVelocitySkew() {
    if (isReducedMotion() || !window.gsap) return;
    const gsapRef = window.gsap;
    const tracks = Array.from(document.querySelectorAll('.marquee-track'));
    marqueeQuickSkews = tracks.map((track) => {
      track.style.willChange = 'transform';
      return gsapRef.quickTo(track, 'skewX', { duration: 0.44, ease: 'power3.out' });
    });
  }

  function updateMarqueeVelocitySkew(velocity) {
    if (!marqueeQuickSkews.length || isReducedMotion()) return;
    const targetSkew = clamp(velocity * 0.075, -MAX_SKEW_DEG, MAX_SKEW_DEG);
    for (let i = 0; i < marqueeQuickSkews.length; i++) {
      marqueeQuickSkews[i](targetSkew);
    }

    if (marqueeSettleTimer) clearTimeout(marqueeSettleTimer);
    marqueeSettleTimer = setTimeout(() => {
      for (let i = 0; i < marqueeQuickSkews.length; i++) {
        marqueeQuickSkews[i](0);
      }
    }, 130);
  }

  function initScrollChoreography() {
    splitScrubStatement();

    // Snapshot .lang-fill target widths before priming them to 0%
    document.querySelectorAll('.lang-fill').forEach((bar) => getLangTargetWidth(bar));
    // Snapshot .ring-progress circumferences & target offsets before priming them
    document.querySelectorAll('.ring-progress').forEach((ring) => getRingMetrics(ring));

    const gsapRef = window.gsap;
    const stRef = window.ScrollTrigger;

    if (!gsapRef || !stRef || isReducedMotion()) {
      revealScrollContentStatic();
      return;
    }

    gsapRef.registerPlugin(stRef);

    // 7a. Staggered .reveal entrances (batched cleanly + jump-scroll safe)
    const reveals = gsapRef.utils.toArray('.reveal');
    revealsCache = reveals.slice();
    if (reveals.length) {
      gsapRef.set(reveals, { y: 24, opacity: 0 });
      stRef.batch(reveals, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          const pending = batch.filter((el) => el.dataset.msRevealed !== '1');
          if (!pending.length) return;
          pending.forEach((el) => { el.dataset.msRevealed = '1'; });
          gsapRef.to(pending, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto'
          });
        }
      });
    }

    // 7b. Word-by-word scroll-scrubbed illumination on #scrub-statement
    const scrubEl = document.getElementById('scrub-statement');
    if (scrubEl) {
      const words = scrubEl.querySelectorAll('.scrub-word');
      if (words.length) {
        gsapRef.set(words, { opacity: 0.18 });
        gsapRef.to(words, {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: scrubEl,
            start: 'top 84%',
            end: 'bottom 45%',
            scrub: 0.65
          }
        });
      }
    }

    // 7c. Scroll-drawn glowing vertical spine #timeline-fill
    const timelineFill = document.getElementById('timeline-fill');
    if (timelineFill) {
      const triggerEl = document.getElementById('timeline-wrap') || timelineFill.closest('section') || timelineFill.parentElement;
      gsapRef.set(timelineFill, { scaleY: 0, transformOrigin: 'top center' });
      gsapRef.to(timelineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top 76%',
          end: 'bottom 64%',
          scrub: 0.55
        }
      });
    }

    // 7d. Animated .ring-progress SVG circular metric gauges (About metrics)
    const ringEls = gsapRef.utils.toArray('.ring-progress');
    if (ringEls.length) {
      ringEls.forEach((el) => {
        const { circ } = getRingMetrics(el);
        el.style.strokeDasharray = String(circ);
        gsapRef.set(el, { strokeDashoffset: circ });
      });
      const ringTrigger = document.querySelector('.stats-bento') || document.getElementById('about') || ringEls[0].parentElement;
      stRef.create({
        trigger: ringTrigger,
        start: 'top 86%',
        once: true,
        onEnter: () => animateRingGauges(false)
      });
    }

    // 7e. Animated skill proficiency bars .skill-fill
    const skillFills = gsapRef.utils.toArray('.skill-fill');
    if (skillFills.length) {
      const skillsContainer = document.getElementById('skills-grid') || document.getElementById('skills') || skillFills[0].parentElement;
      stRef.create({
        trigger: skillsContainer,
        start: 'top 85%',
        once: true,
        onEnter: () => animateSkillBars(false)
      });
    }

    // 7f. Animated GitHub language bars .lang-fill (#certifications)
    const langFills = gsapRef.utils.toArray('.lang-fill');
    if (langFills.length) {
      gsapRef.set(langFills, { width: '0%' });
      const certsTrigger = document.getElementById('certifications') || langFills[0].closest('.gh-card') || langFills[0].parentElement;
      stRef.create({
        trigger: certsTrigger,
        start: 'top 84%',
        once: true,
        onEnter: () => animateLangBars(false)
      });
    }

    // 7g. Diagonal wave cascade on .gh-cell heatmap squares
    const ghCells = gsapRef.utils.toArray('.gh-cell');
    if (ghCells.length) {
      gsapRef.set(ghCells, { opacity: 0, scale: 0.3, transformOrigin: 'center center' });
      const ghTrigger = document.getElementById('gh-heatmap') || document.getElementById('certifications') || ghCells[0].parentElement;
      stRef.create({
        trigger: ghTrigger,
        start: 'top 88%',
        once: true,
        onEnter: () => animateHeatmapWave(false)
      });
    }

    // 7h. Smooth eased .counter roll-ups
    gsapRef.utils.toArray('.counter').forEach((el) => {
      formatCounterValue(el, 0);
      stRef.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => animateCounter(el, false)
      });
    });

    // 7i. Velocity-reactive marquee skew
    initMarqueeVelocitySkew();

    // If page opened mid-scroll or via hash link, reveal everything at/above current scrollY
    const initialY = window.scrollY || window.pageYOffset || 0;
    if (initialY > 40) {
      revealUpToY(initialY, { immediate: true, animateViewport: true });
    }

    // Refresh ScrollTrigger once web fonts/layout settle
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => stRef.refresh()).catch(() => {});
    }
    window.addEventListener('load', () => {
      stRef.refresh();
      const sy = window.scrollY || window.pageYOffset || 0;
      if (sy > 40) revealUpToY(sy, { immediate: false, animateViewport: true });
    }, { once: true });
  }

  /* --------------------------------------------------------------------------
     PUBLIC INITIALIZATION & API
     -------------------------------------------------------------------------- */
  function init() {
    if (initialized) return api;
    initialized = true;

    cacheTelemetryNodes();
    initSpotlightCards();
    initAnchorNavigation();
    initNativeScrollFallback();

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    initLenis();
    initMagneticAndTilt();
    initScrollChoreography();
    bindHeroEntranceTrigger();

    // Prime telemetry immediately on load
    handleScrollTelemetry(getNativeProgress(), 0);

    return api;
  }

  const api = {
    init,
    playHeroEntrance,
    scrollTo,
    get lenis() {
      return lenis;
    }
  };

  window.MotionSystem = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
