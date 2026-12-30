import { useEffect, useRef, useState } from 'react';
import {
  ACCENT_RGB,
  ASSETS,
  CATEGORY_COUNT,
  COPY,
  GEOM,
  INK_RGB,
  MIN_STEP_INTERVAL,
  SEGMENT_DURATIONS,
  clamp,
  computeLayout,
  cubic,
  expo,
  inout,
  lerp,
  lerpGreyTo,
  quad,
  sub,
  type FrameLayout,
  type Lang,
} from './sapheiraData';

const LANG_STORAGE_KEY = 'sapheira_lang';

function getInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'fa') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'fa';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const t = COPY[lang];

  useEffect(() => {
    const copy = COPY[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-en', lang === 'en');
    document.title = copy.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', copy.description);

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage access issues
    }

    // Load Playfair Display lazily only when switching to English so Persian boot stays instant
    if (lang === 'en' && !document.getElementById('sapheira-playfair-font')) {
      const link = document.createElement('link');
      link.id = 'sapheira-playfair-font';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..900&display=swap';
      document.head.appendChild(link);
    }
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  };
  const navRef = useRef<HTMLElement>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([null, null, null, null]);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null, null]);

  const ghostRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);

  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring1GlowRef = useRef<HTMLDivElement>(null);
  const ring1InnerRef = useRef<HTMLDivElement>(null);
  const ring1ReflRef = useRef<HTMLImageElement>(null);
  const ring1ImgRef = useRef<HTMLImageElement>(null);

  const boxImgRef = useRef<HTMLImageElement>(null);
  const boxLipRef = useRef<HTMLImageElement>(null);
  const hlLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hlAbiRef = useRef<HTMLSpanElement>(null);
  const hlBarayeRef = useRef<HTMLSpanElement>(null);
  const listItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  const cardLRef = useRef<HTMLDivElement>(null);
  const cardRRef = useRef<HTMLDivElement>(null);
  const cardLTitleRef = useRef<HTMLDivElement>(null);
  const cardRTitleRef = useRef<HTMLDivElement>(null);
  const haloPhotoRef = useRef<HTMLDivElement>(null);
  const ovalPhotoRef = useRef<HTMLDivElement>(null);

  const ring2Ref = useRef<HTMLDivElement>(null);
  const ring2ImgRef = useRef<HTMLImageElement>(null);

  const handWrapRef = useRef<HTMLDivElement>(null);
  const handBareRef = useRef<HTMLImageElement>(null);
  const handRingedRef = useRef<HTMLImageElement>(null);
  const s4TitleRef = useRef<HTMLHeadingElement>(null);
  const s4ParaRef = useRef<HTMLParagraphElement>(null);
  const s4BuyRef = useRef<HTMLButtonElement>(null);
  const s4RuleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const navInteractiveEls = navRef.current
      ? Array.from(navRef.current.querySelectorAll<HTMLElement>('a, button'))
      : [];

    let layout: FrameLayout = computeLayout(window.innerWidth, window.innerHeight);
    let pos = 0;
    let introDone = false;
    let isAnimating = false;
    let animRaf = 0;
    let animStart = 0;
    let animFrom = 0;
    let animTo = 0;
    let animDur = 0;
    let lastStepStart = -Infinity;
    let queuedDir: 1 | -1 | 0 = 0;
    let queueTimer: number | null = null;
    let wheelArmed = true;
    let wheelIdleTimer: number | null = null;
    let prevWheelAbs = 0;
    let touchStartY = 0;
    let introFailsafe: number | null = null;
    let idlePreloadHandle: number | null = null;
    let activeAnimations: Animation[] = [];
    let disposed = false;
    let lastNavInteractive: boolean | null = null;
    let lastCardRCursorPointer: boolean | null = null;

    // Precomputed layout-dependent geometry values
    let boxStoneX = 0;
    let boxStoneY = 0;
    let ring1EndW = 0;
    let hScaleBase = 0;
    let handW = 0;
    let bcX = 0;
    let bcY = 0;
    let finalBcX = 0;
    let finalBcY = 0;
    let r2StartW = 0;

    const applyLayout = () => {
      layout = computeLayout(window.innerWidth, window.innerHeight);
      document.body.classList.toggle('mob', layout.isMob);
      document.documentElement.style.setProperty('--s', String(layout.s));

      const frameTransform = `translate(${layout.ox}px,${layout.oy}px) scale(${layout.s})`;
      for (const fr of frameRefs.current) {
        if (fr) {
          fr.style.width = `${layout.W}px`;
          fr.style.height = `${layout.H}px`;
          fr.style.transform = frameTransform;
        }
      }

      boxStoneX = layout.boxX + GEOM.boxStoneXRatio * layout.boxW;
      boxStoneY = layout.boxY + GEOM.boxStoneYRatio * layout.boxW;
      ring1EndW = (GEOM.boxRingWidthRatio * layout.boxW) / GEOM.ring1VisibleWidthRatio;

      hScaleBase = layout.handH / GEOM.handSrcH;
      handW = GEOM.handSrcW * hScaleBase;
      bcX = GEOM.handArmBottomCenterSrcX * hScaleBase;
      bcY = layout.handH;
      finalBcX = layout.handFinalX + bcX;
      finalBcY = layout.handFinalY + bcY;

      r2StartW =
        (GEOM.ovalCardRingWidthRatio * layout.ovalEndSize) / GEOM.ring2VisibleWidthRatio;

      // Halo card photo (static inside card L)
      if (haloPhotoRef.current) {
        const size = layout.cardL.w;
        const left = layout.cardL.w / 2 - GEOM.haloStoneXRatio * size;
        const top = layout.cardL.h * 0.6 - GEOM.haloStoneYRatio * size;
        haloPhotoRef.current.style.width = `${size}px`;
        haloPhotoRef.current.style.height = `${size}px`;
        haloPhotoRef.current.style.transform = `translate3d(${left}px,${top}px,0)`;
      }

      // Oval card photo base size = 1000×1000? Use cardR.w as base & GPU-scale during C
      if (ovalPhotoRef.current) {
        const base = layout.cardR.w;
        ovalPhotoRef.current.style.width = `${base}px`;
        ovalPhotoRef.current.style.height = `${base}px`;
      }

      // Left card static geometry
      if (cardLRef.current) {
        cardLRef.current.style.left = `${layout.cardL.x}px`;
        cardLRef.current.style.top = `${layout.cardL.y}px`;
        cardLRef.current.style.width = `${layout.cardL.w}px`;
        cardLRef.current.style.height = `${layout.cardL.h}px`;
      }

      // Hand wrap static dimensions
      if (handWrapRef.current) {
        handWrapRef.current.style.width = `${handW}px`;
        handWrapRef.current.style.height = `${layout.handH}px`;
        handWrapRef.current.style.transformOrigin = `${bcX}px ${bcY}px`;
      }

      render(pos);
    };

    const render = (p: number) => {
      const { vh, vw, s, ox, oy, W, cardL, cardR } = layout;

      const uA = clamp(p);
      const uB = clamp(p - 1);
      const uC = clamp(p - 2);
      const uD = clamp(p - 3);

      const a = cubic(sub(uA, 0, 0.63));
      const b = cubic(uB);
      const c = expo(uC);
      const d = quad(sub(uD, 0, 0.52));

      const Y0 = -vh * a;
      const Y1 = vh * (1 - a) - vh * b;
      const Y2 = vh * (1 - b) - vh * d;
      const Y3 = vh * (1 - d);
      const ys = [Y0, Y1, Y2, Y3];

      for (let i = 0; i < 4; i++) {
        const sec = secRefs.current[i];
        if (!sec) continue;
        const y = ys[i];
        const vis = Math.abs(y) < vh;
        sec.style.visibility = vis ? 'visible' : 'hidden';
        if (vis) sec.style.transform = `translate3d(0,${y}px,0)`;
      }

      // Navigation opacity (never clobber Web Animations intro before done)
      if (introDone && navRef.current) {
        const navOp =
          p < 1 ? 1 - sub(uA, 0, 0.25) : p < 2 ? 0 : p < 3 ? c : 1 - sub(uD, 0, 0.2);
        navRef.current.style.opacity = String(navOp);
        navRef.current.style.visibility = navOp <= 0.001 ? 'hidden' : 'visible';
        const active = navOp > 0.5;
        if (active !== lastNavInteractive) {
          lastNavInteractive = active;
          const pe = active ? 'auto' : 'none';
          for (let i = 0; i < navInteractiveEls.length; i++) {
            navInteractiveEls[i].style.pointerEvents = pe;
          }
        }
      }

      // Segment A — Ring 1 & Box front lip
      const r = cubic(sub(uA, 0.03, 0.66));
      if (ring1Ref.current) {
        if (p < 2) {
          const stoneX = lerp(layout.r1StartX, boxStoneX, r);
          const stoneY = lerp(layout.r1StartY, boxStoneY + Y1 / s, r);
          const ringW = lerp(layout.r1StartW, ring1EndW, r);
          const k = ringW / GEOM.ring1BoxSize;
          ring1Ref.current.style.visibility = 'visible';
          ring1Ref.current.style.transformOrigin = `${GEOM.ring1StoneX}px ${GEOM.ring1StoneY}px`;
          ring1Ref.current.style.transform = `translate3d(${stoneX - GEOM.ring1StoneX}px,${stoneY - GEOM.ring1StoneY}px,0) scale(${k})`;
        } else {
          ring1Ref.current.style.visibility = 'hidden';
        }
      }

      if (introDone && ring1GlowRef.current && p < 2) {
        ring1GlowRef.current.style.opacity = String(lerp(1, 0.5, r));
      }

      if (ring1ReflRef.current && p < 2) {
        ring1ReflRef.current.style.opacity = String(0.32 * (1 - sub(r, 0, 1 / 3)));
      }

      if (boxLipRef.current) {
        const lipOp = p < 2 ? sub(r, 0.8, 0.97) : 0;
        const vis = lipOp > 0.001 && p < 2;
        boxLipRef.current.style.visibility = vis ? 'visible' : 'hidden';
        if (vis) {
          boxLipRef.current.style.opacity = String(lipOp);
          boxLipRef.current.style.transform = `translate3d(${layout.boxX}px,${layout.boxY + Y1 / s}px,0)`;
        }
      }

      // Section 2 — Headline & list (update while section 2 is active or near viewport)
      if (Math.abs(Y1) < vh * 1.05 || p === 1) {
        const hlVis = sub(uA, 0.58, 0.61);
        for (let i = 0; i < 5; i++) {
          const lineEl = hlLineRefs.current[i];
          if (!lineEl) continue;
          lineEl.style.opacity = String(hlVis);
          const fillT = sub(uA, 0.6 + 0.06 * i, 0.76 + 0.06 * i);
          if (i === 2) {
            lineEl.style.color = lerpGreyTo(ACCENT_RGB, fillT);
          } else if (i === 3) {
            if (hlAbiRef.current) hlAbiRef.current.style.color = lerpGreyTo(ACCENT_RGB, fillT);
            if (hlBarayeRef.current)
              hlBarayeRef.current.style.color = lerpGreyTo(INK_RGB, fillT);
          } else {
            lineEl.style.color = lerpGreyTo(INK_RGB, fillT);
          }
        }

        for (let i = 0; i < CATEGORY_COUNT; i++) {
          const li = listItemRefs.current[i];
          if (!li) continue;
          const t = cubic(sub(uA, 0.66 + 0.02 * i, 0.84 + 0.02 * i));
          li.style.opacity = String(t);
          li.style.transform = `translate3d(0,${(1 - t) * 14}px,0)`;
        }
      }

      // Segment C — Cards
      if (cardLRef.current) {
        cardLRef.current.style.transform = `translate3d(${-(cardL.x + cardL.w + 40) * c}px,0,0)`;
        cardLRef.current.style.opacity = String(1 - c);
      }

      if (cardRRef.current) {
        const rx = lerp(cardR.x, -ox / s, c);
        const ry = lerp(cardR.y, -oy / s, c);
        const rw = lerp(cardR.w, vw / s, c);
        const rh = lerp(cardR.h, vh / s, c);

        cardRRef.current.style.left = `${rx}px`;
        cardRRef.current.style.top = `${ry}px`;
        cardRRef.current.style.width = `${rw}px`;
        cardRRef.current.style.height = `${rh}px`;
        cardRRef.current.style.borderRadius = `${24 * (1 - c)}px`;
        cardRRef.current.style.borderColor = `rgba(255,255,255,${0.2 * (1 - c)})`;

        const isPtr = Math.abs(p - 2) < 0.001;
        if (isPtr !== lastCardRCursorPointer) {
          lastCardRCursorPointer = isPtr;
          cardRRef.current.style.cursor = isPtr ? 'pointer' : 'default';
        }

        // GPU-scaled photo transform (zero layout recalculation per frame)
        if (ovalPhotoRef.current) {
          const closedStoneFX = cardR.x + cardR.w / 2;
          const closedStoneFY = cardR.y + cardR.h * 0.6;
          const photoSize = lerp(cardR.w, layout.ovalEndSize, c);
          const photoScale = photoSize / cardR.w;
          const stoneFX = lerp(closedStoneFX, layout.ovalEndStoneX, c);
          const stoneFY = lerp(closedStoneFY, layout.ovalEndStoneY, c);
          const photoLeft = stoneFX - rx - GEOM.ovalCardStoneXRatio * photoSize;
          const photoTop = stoneFY - ry - GEOM.ovalCardStoneYRatio * photoSize;
          ovalPhotoRef.current.style.transform = `translate3d(${photoLeft}px,${photoTop}px,0) scale(${photoScale})`;
          ovalPhotoRef.current.style.opacity = p >= 3 ? String(1 - sub(uD, 0, 0.03)) : '1';
        }
      }

      const titleOp = 1 - clamp(1.6 * c);
      if (cardLTitleRef.current) cardLTitleRef.current.style.opacity = String(titleOp);
      if (cardRTitleRef.current) cardRTitleRef.current.style.opacity = String(titleOp);

      // Segment D — Hand, Ring 2 & copy
      if (p >= 2.999 || Math.abs(Y3) < vh) {
        const rise = cubic(sub(uD, 0.06, 0.5));
        const settle = inout(sub(uD, 0.64, 0.86));
        const hs = lerp(0.8, 1, settle);
        const bcXNow = lerp(W / 2, finalBcX, settle);
        const bcYNow = finalBcY + (1 - rise) * layout.handStartDrop;

        if (handWrapRef.current) {
          handWrapRef.current.style.transform = `translate3d(${bcXNow - bcX}px,${bcYNow - bcY}px,0) scale(${hs})`;
        }

        const land = sub(uD, 0.5, 0.56);
        if (handRingedRef.current) {
          handRingedRef.current.style.opacity = String(land);
        }

        if (ring2Ref.current) {
          const r2Op = p >= 3 ? Math.min(sub(uD, 0, 0.025), 1 - land) : 0;
          const vis = r2Op > 0.001;
          ring2Ref.current.style.visibility = vis ? 'visible' : 'hidden';
          if (vis) {
            const t = cubic(sub(uD, 0, 0.52));
            const startStoneX = layout.ovalEndStoneX;
            const startStoneY = layout.ovalEndStoneY + Y2 / s;
            const handStoneFX =
              bcXNow + (GEOM.handStoneSrcX - GEOM.handArmBottomCenterSrcX) * hScaleBase * hs;
            const handStoneFY =
              bcYNow + (GEOM.handStoneSrcY - GEOM.handSrcH) * hScaleBase * hs;
            const handStoneTopY = handStoneFY + Y3 / s;
            const ring2EndW =
              (GEOM.handStoneSrcW * hScaleBase * hs) / GEOM.ring2StoneWidthRatio;

            const r2X = lerp(startStoneX, handStoneFX, t);
            const r2Y = lerp(startStoneY, handStoneTopY, t);
            const r2W = lerp(r2StartW, ring2EndW, t);
            const k2 = r2W / GEOM.ring2BoxSize;

            ring2Ref.current.style.opacity = String(r2Op);
            ring2Ref.current.style.transformOrigin = `${GEOM.ring2StoneX}px ${GEOM.ring2StoneY}px`;
            ring2Ref.current.style.transform = `translate3d(${r2X - GEOM.ring2StoneX}px,${r2Y - GEOM.ring2StoneY}px,0) scale(${k2})`;
          }
        }

        const copySpecs: Array<[HTMLElement | null, number, number]> = [
          [s4TitleRef.current, 0.8, 0.92],
          [s4ParaRef.current, 0.83, 0.95],
          [s4BuyRef.current, 0.86, 0.98],
          [s4RuleRef.current, 0.88, 1.0],
        ];
        for (const [el, a0, b0] of copySpecs) {
          if (!el) continue;
          const t = cubic(sub(uD, a0, b0));
          el.style.opacity = String(t);
          el.style.transform = `translate3d(0,${(1 - t) * 24}px,0)`;
        }
      } else if (ring2Ref.current) {
        ring2Ref.current.style.visibility = 'hidden';
      }
    };

    const scheduleQueueFlush = () => {
      if (queueTimer !== null) {
        window.clearTimeout(queueTimer);
        queueTimer = null;
      }
      if (queuedDir === 0 || isAnimating) return;
      const wait = Math.max(0, MIN_STEP_INTERVAL - (performance.now() - lastStepStart));
      queueTimer = window.setTimeout(() => {
        queueTimer = null;
        if (queuedDir !== 0 && !isAnimating && !disposed) {
          const dir = queuedDir;
          queuedDir = 0;
          requestStep(dir);
        }
      }, wait);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const u = animDur > 0 ? clamp((now - animStart) / animDur) : 1;
      pos = lerp(animFrom, animTo, u);
      render(pos);

      if (u < 1) {
        animRaf = window.requestAnimationFrame(tick);
      } else {
        pos = animTo;
        isAnimating = false;
        render(pos);
        scheduleQueueFlush();
      }
    };

    const startStep = (targetPos: number) => {
      const clampedTarget = clamp(Math.round(targetPos), 0, 4);
      if (clampedTarget === pos) return;

      lastStepStart = performance.now();

      if (reducedMotion) {
        pos = clampedTarget;
        isAnimating = false;
        render(pos);
        return;
      }

      const segIdx = clampedTarget > pos ? Math.floor(pos) : Math.ceil(pos) - 1;
      animFrom = pos;
      animTo = clampedTarget;
      animDur = SEGMENT_DURATIONS[clamp(segIdx, 0, 3)];
      animStart = performance.now();
      isAnimating = true;
      if (animRaf) window.cancelAnimationFrame(animRaf);
      animRaf = window.requestAnimationFrame(tick);
    };

    const requestStep = (dir: 1 | -1) => {
      if (!introDone) return;
      const now = performance.now();
      if (isAnimating || (!reducedMotion && now - lastStepStart < MIN_STEP_INTERVAL)) {
        queuedDir = dir;
        scheduleQueueFlush();
        return;
      }
      const nextPos = clamp(Math.round(pos) + dir, 0, 4);
      if (nextPos === pos) return;
      startStep(nextPos);
    };

    const goToExact = (target: number) => {
      if (!introDone) return;
      if (
        isAnimating ||
        (!reducedMotion && performance.now() - lastStepStart < MIN_STEP_INTERVAL)
      ) {
        queuedDir = target > pos ? 1 : target < pos ? -1 : 0;
        scheduleQueueFlush();
        return;
      }
      startStep(target);
    };

    const finishIntro = () => {
      if (introDone || disposed) return;
      introDone = true;
      if (introFailsafe !== null) {
        window.clearTimeout(introFailsafe);
        introFailsafe = null;
      }

      const fadeEls = [
        navRef.current,
        taglineRef.current,
        scrollBtnRef.current,
        cartBtnRef.current,
        ghostRef.current,
      ];
      for (const el of fadeEls) {
        if (el) el.style.opacity = '1';
      }
      if (ring1InnerRef.current) {
        ring1InnerRef.current.style.opacity = '1';
        ring1InnerRef.current.style.transform = 'none';
        ring1InnerRef.current.style.filter = 'none';
      }
      if (ring1GlowRef.current) {
        ring1GlowRef.current.style.opacity = '1';
        ring1GlowRef.current.style.transform = 'translate(-50%,-50%) scale(1)';
      }

      for (const anim of activeAnimations) {
        try {
          anim.cancel();
        } catch {
          // ignore
        }
      }
      activeAnimations = [];
      render(pos);

      // Warm off-screen assets during idle time after hero is live
      const warmOffscreen = () => {
        if (disposed) return;
        const urls = [ASSETS.box, ASSETS.cards, ASSETS.oval, ASSETS.handBare, ASSETS.hand];
        for (const url of urls) {
          const img = new Image();
          img.decoding = 'async';
          img.src = url;
        }
      };
      const ric = (window as Window & { requestIdleCallback?: typeof window.requestIdleCallback })
        .requestIdleCallback;
      if (typeof ric === 'function') {
        idlePreloadHandle = ric(warmOffscreen, { timeout: 1200 });
      } else {
        idlePreloadHandle = globalThis.setTimeout(warmOffscreen, 250) as unknown as number;
      }
    };

    const runIntro = async () => {
      if (reducedMotion) {
        finishIntro();
        return;
      }

      // Only wait for critical hero fonts + hero ring image (max 1.8s) for instant boot
      const waitHeroRing =
        ring1ImgRef.current && typeof ring1ImgRef.current.decode === 'function'
          ? ring1ImgRef.current.decode().catch(() => undefined)
          : Promise.resolve();
      const waitFonts = document.fonts
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
      const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1800));

      await Promise.race([Promise.all([waitFonts, waitHeroRing]), timeout]);
      if (disposed) return;

      introFailsafe = window.setTimeout(finishIntro, 2200);

      const addAnim = (
        el: HTMLElement | null,
        frames: Keyframe[],
        opts: KeyframeAnimationOptions,
      ) => {
        if (!el || typeof el.animate !== 'function') return;
        activeAnimations.push(el.animate(frames, { fill: 'both', ...opts }));
      };

      addAnim(navRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 60,
        easing: 'ease-out',
      });
      addAnim(taglineRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 100,
        easing: 'ease-out',
      });
      addAnim(scrollBtnRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 140,
        easing: 'ease-out',
      });
      addAnim(cartBtnRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 180,
        easing: 'ease-out',
      });
      addAnim(ring1InnerRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 170,
        delay: 450,
        easing: 'linear',
      });
      addAnim(
        ring1InnerRef.current,
        [
          { transform: 'translateY(8.5%)', filter: 'brightness(0.6)' },
          { transform: 'translateY(0)', filter: 'brightness(1)' },
        ],
        {
          duration: 620,
          delay: 600,
          easing: 'cubic-bezier(.33,1,.68,1)',
        },
      );
      addAnim(
        ring1GlowRef.current,
        [
          { opacity: 0, transform: 'translate(-50%,-50%) scale(0.85)' },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' },
        ],
        {
          duration: 780,
          delay: 450,
          easing: 'cubic-bezier(.33,1,.68,1)',
        },
      );
      addAnim(ghostRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 600,
        delay: 550,
        easing: 'ease-out',
      });

      if (activeAnimations.length === 0) {
        finishIntro();
        return;
      }

      Promise.all(activeAnimations.map((a) => a.finished.catch(() => undefined))).then(
        finishIntro,
      );
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= window.innerHeight;
      const abs = Math.abs(delta);
      const now = performance.now();

      if (wheelIdleTimer !== null) window.clearTimeout(wheelIdleTimer);
      wheelIdleTimer = window.setTimeout(() => {
        wheelArmed = true;
        prevWheelAbs = 0;
        wheelIdleTimer = null;
      }, 300);

      if (!wheelArmed && abs >= 20 && abs > prevWheelAbs * 1.8 && now - lastStepStart >= 600) {
        wheelArmed = true;
      }

      prevWheelAbs = abs;

      if (!introDone) return;

      if (wheelArmed && abs > 4) {
        wheelArmed = false;
        requestStep(delta > 0 ? 1 : -1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!introDone || e.changedTouches.length === 0) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40) requestStep(dy > 0 ? 1 : -1);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        requestStep(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        requestStep(-1);
      }
    };

    const onScrollBtnClick = () => {
      if (Math.abs(pos) < 0.001) goToExact(1);
    };

    const onOvalCardActivate = () => {
      if (Math.abs(pos - 2) < 0.001 && !isAnimating) goToExact(3);
    };

    const onOvalCardKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        Math.abs(pos - 2) < 0.001 &&
        !isAnimating
      ) {
        e.preventDefault();
        e.stopPropagation();
        goToExact(3);
      }
    };

    const onResize = () => applyLayout();

    const scrollBtn = scrollBtnRef.current;
    const cardR = cardRRef.current;

    applyLayout();
    runIntro();

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    scrollBtn?.addEventListener('click', onScrollBtnClick);
    cardR?.addEventListener('click', onOvalCardActivate);
    cardR?.addEventListener('keydown', onOvalCardKeyDown);

    return () => {
      disposed = true;
      if (animRaf) window.cancelAnimationFrame(animRaf);
      if (queueTimer !== null) window.clearTimeout(queueTimer);
      if (wheelIdleTimer !== null) window.clearTimeout(wheelIdleTimer);
      if (introFailsafe !== null) window.clearTimeout(introFailsafe);
      if (idlePreloadHandle !== null) {
        const cic = (window as Window & { cancelIdleCallback?: typeof window.cancelIdleCallback })
          .cancelIdleCallback;
        if (typeof cic === 'function') {
          cic(idlePreloadHandle);
        } else {
          globalThis.clearTimeout(idlePreloadHandle);
        }
      }
      for (const anim of activeAnimations) {
        try {
          anim.cancel();
        } catch {
          // ignore
        }
      }
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      scrollBtn?.removeEventListener('click', onScrollBtnClick);
      cardR?.removeEventListener('click', onOvalCardActivate);
      cardR?.removeEventListener('keydown', onOvalCardKeyDown);
    };
  }, []);

  const preventLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
  };

  return (
    <>
      <div className="stage">
        {/* Section 1 — Hero (dark) */}
        <section
          className="sec sec-dark"
          ref={(el) => {
            secRefs.current[0] = el;
          }}
        >
          <div
            className="frame"
            ref={(el) => {
              frameRefs.current[0] = el;
            }}
          >
            <div className="hero-ghost" ref={ghostRef}>
              {t.ghostWord}
            </div>

            <div className="hero-tagline" ref={taglineRef}>
              <span className="hero-tagline-line" aria-hidden="true" />
              <span className="hero-tagline-text">{t.tagline}</span>
            </div>

            <button
              type="button"
              className="hero-scroll"
              ref={scrollBtnRef}
              aria-label={t.scrollAria}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="4" x2="12" y2="20" />
                <polyline points="6 14 12 20 18 14" />
              </svg>
            </button>

            <button type="button" className="hero-cart" ref={cartBtnRef}>
              {t.addToCart}
            </button>
          </div>
        </section>

        {/* Section 2 — Ring box + headline (light) */}
        <section
          className="sec sec-light"
          ref={(el) => {
            secRefs.current[1] = el;
          }}
        >
          <div
            className="frame"
            ref={(el) => {
              frameRefs.current[1] = el;
            }}
          >
            <ul className="box-list">
              {t.categories.map((item, idx) => (
                <li
                  key={idx}
                  ref={(el) => {
                    listItemRefs.current[idx] = el;
                  }}
                >
                  <span>{item}</span>
                  <i aria-hidden="true" />
                </li>
              ))}
            </ul>

            <img
              ref={boxImgRef}
              className="box-img"
              src={ASSETS.box}
              alt={t.boxAlt}
              loading="eager"
              decoding="async"
              draggable={false}
            />

            <h1 className="box-headline">
              <span
                className="hl-line"
                ref={(el) => {
                  hlLineRefs.current[0] = el;
                }}
              >
                {t.headline[0]}
              </span>
              <span
                className="hl-line"
                ref={(el) => {
                  hlLineRefs.current[1] = el;
                }}
              >
                {t.headline[1]}
              </span>
              <span
                className="hl-line"
                ref={(el) => {
                  hlLineRefs.current[2] = el;
                }}
              >
                {t.headline[2]}
              </span>
              <span
                className="hl-line"
                ref={(el) => {
                  hlLineRefs.current[3] = el;
                }}
              >
                <span ref={hlAbiRef}>{t.headline[3][0]}</span>
                <span ref={hlBarayeRef}>{t.headline[3][1]}</span>
              </span>
              <span
                className="hl-line"
                ref={(el) => {
                  hlLineRefs.current[4] = el;
                }}
              >
                {t.headline[4]}
              </span>
            </h1>
          </div>
        </section>

        {/* Section 3 — Two product cards (dark) */}
        <section
          className="sec sec-dark"
          ref={(el) => {
            secRefs.current[2] = el;
          }}
        >
          <div
            className="frame"
            ref={(el) => {
              frameRefs.current[2] = el;
            }}
          >
            <div className="card card-royal" ref={cardLRef}>
              <div className="card-title-wrap" ref={cardLTitleRef}>
                <h3>{t.cardLeftTitle}</h3>
                <p>{t.cardLeftSub}</p>
              </div>
              <div
                className="card-photo card-photo-halo"
                ref={haloPhotoRef}
                style={{ backgroundImage: `url("${ASSETS.cards}")` }}
              />
            </div>

            <div
              className="card card-oval"
              ref={cardRRef}
              role="button"
              tabIndex={0}
              aria-label={t.cardRightAria}
            >
              <div className="card-title-wrap" ref={cardRTitleRef}>
                <h3>{t.cardRightTitle}</h3>
                <p>{t.cardRightSub}</p>
              </div>
              <div
                className="card-photo card-photo-oval"
                ref={ovalPhotoRef}
                style={{ backgroundImage: `url("${ASSETS.cards}")` }}
              />
            </div>
          </div>
        </section>

        {/* Section 4 — Ring on the hand (light) */}
        <section
          className="sec sec-light"
          ref={(el) => {
            secRefs.current[3] = el;
          }}
        >
          <div
            className="frame"
            ref={(el) => {
              frameRefs.current[3] = el;
            }}
          >
            <div className="hand-wrap" ref={handWrapRef}>
              <img
                ref={handBareRef}
                src={ASSETS.handBare}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                draggable={false}
              />
              <img
                ref={handRingedRef}
                className="hand-ringed"
                src={ASSETS.hand}
                alt={t.handAlt}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>

            <div className="s4-copy">
              <h2 ref={s4TitleRef}>{t.s4Title}</h2>
              <p ref={s4ParaRef}>{t.s4Paragraph}</p>
              <button type="button" className="s4-buy" ref={s4BuyRef}>
                {t.buyNow}
              </button>
            </div>

            <div className="s4-rule" ref={s4RuleRef} aria-hidden="true" />
          </div>
        </section>
      </div>

      {/* Top travelling layer */}
      <div className="top" aria-hidden="true">
        <div
          className="frame"
          ref={(el) => {
            frameRefs.current[4] = el;
          }}
        >
          <div className="ring1" ref={ring1Ref}>
            <div className="ring1-glow" ref={ring1GlowRef} />
            <div className="ring1-inner" ref={ring1InnerRef}>
              <img
                ref={ring1ReflRef}
                className="ring1-refl"
                src={ASSETS.ring}
                alt=""
                loading="eager"
                decoding="async"
                draggable={false}
              />
              <img
                ref={ring1ImgRef}
                className="ring1-img"
                src={ASSETS.ring}
                alt=""
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                draggable={false}
              />
            </div>
          </div>

          <img
            ref={boxLipRef}
            className="box-lip"
            src={ASSETS.box}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
          />

          <div className="ring2" ref={ring2Ref}>
            <img
              ref={ring2ImgRef}
              src={ASSETS.oval}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Fixed Navigation */}
      <nav className="nav" ref={navRef} aria-label={t.navAria}>
        <a href="#" className="nav-logo" onClick={preventLink}>
          <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
            <path d="M12 1l3 5-3 5-3-5zM12 13l3 5-3 5-3-5zM1 12l5-3 5 3-5 3zM13 12l5-3 5 3-5 3z" />
          </svg>
          <span>{t.brand}</span>
        </a>

        <div className="nav-links">
          {t.navLinks.map((label, idx) => (
            <a key={idx} href="#" onClick={preventLink}>
              {label}
            </a>
          ))}
        </div>

        <div className="nav-icons">
          <button
            type="button"
            className="lang-btn"
            onClick={toggleLang}
            aria-label={t.langToggleAria}
          >
            {t.langToggleLabel}
          </button>
          <button type="button" className="icon-btn" aria-label={t.searchAria}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="16" y1="16" x2="20" y2="20" />
            </svg>
          </button>
          <button type="button" className="icon-btn" aria-label={t.accountAria}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </button>
        </div>
      </nav>
    </>
  );
}
