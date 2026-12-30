const proxy = (rawUrl: string, width: number, quality = 82) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${width}&q=${quality}`;

// Right-sized WebP widths for fast loading while remaining Retina-crisp
export const ASSETS = {
  ring: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071306_db0908c5-9821-4167-acdf-c83d10a63c3b.png',
    1200,
  ),
  box: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071309_48ab428b-3416-4c44-b14b-0cf58fcfcc3c.png',
    1024,
  ),
  oval: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071344_adcfb36a-362a-4055-8277-1497721376cd.png',
    1200,
  ),
  hand: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071347_bbfb938c-c447-4a02-9eb5-1a5c3faf6864.png',
    960,
  ),
  handBare: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_072005_b65b9504-1e43-4aca-8734-403785619939.png',
    960,
  ),
  cards: proxy(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071159_67ccb5a0-ad81-4e9b-a597-00b76afd2120.png',
    1600,
  ),
} as const;

export type Lang = 'fa' | 'en';

export interface SiteCopy {
  title: string;
  description: string;
  brand: string;
  navAria: string;
  navLinks: readonly string[];
  searchAria: string;
  accountAria: string;
  langToggleLabel: string;
  langToggleAria: string;
  ghostWord: string;
  tagline: string;
  scrollAria: string;
  addToCart: string;
  categories: readonly string[];
  boxAlt: string;
  headline: readonly [string, string, string, readonly [string, string], string];
  cardLeftTitle: string;
  cardLeftSub: string;
  cardRightTitle: string;
  cardRightSub: string;
  cardRightAria: string;
  handAlt: string;
  s4Title: string;
  s4Paragraph: string;
  buyNow: string;
}

export const COPY: Record<Lang, SiteCopy> = {
  fa: {
    title: 'سافیرا — سفر انگشتر یاقوت کبود',
    description: 'سافیرا — روایتی چهاربخشی و تعاملی از سفر انگشتر یاقوت کبود.',
    brand: 'سافیرا',
    navAria: 'منوی اصلی',
    navLinks: ['خانه', 'سنگ‌های قیمتی', 'مجله', 'درباره ما', 'نگهداری'],
    searchAria: 'جستجو',
    accountAria: 'حساب کاربری',
    langToggleLabel: 'EN',
    langToggleAria: 'Switch language to English',
    ghostWord: 'یاقوت‌ها',
    tagline: 'یاقوت کبود نایاب، برای تو',
    scrollAria: 'رفتن به بخش بعدی',
    addToCart: 'افزودن به سبد',
    categories: [
      'آویزهای یاقوت کبود.',
      'تک‌نگین‌های بیضی.',
      'پایه‌های نامزدی.',
      'دستبند تنیس.',
      'گوشواره‌های هاله الماس.',
      'آویز هاله.',
      'حلقه‌های عروسی.',
      'اتاق‌های بازدید خصوصی.',
      'کلکسیون‌های هدیه.',
    ],
    boxAlt: 'جعبه مخملی سرمه‌ای باز با انگشتر یاقوت کبود',
    headline: ['درخشش', 'بی‌پایان', 'در رنگ', ['آبی', ' برای'], 'تو.'],
    cardLeftTitle: 'رویال',
    cardLeftSub: 'رکاب هاله',
    cardRightTitle: 'تراش بیضی',
    cardRightSub: 'رکاب بیضی',
    cardRightAria: 'نمایش انگشتر تراش بیضی',
    handAlt: 'دست برافراشته با انگشتر یاقوت کبود تراش بیضی سافیرا',
    s4Title: 'سافیرا',
    s4Paragraph:
      'آبیِ نایاب. طراحی ماندگار. سافیرا گوهرهای استثنایی و هنرِ استادکاران را گرد هم می‌آورد تا جواهراتی فاخر برای ارزشمندترین لحظه‌های زندگی بیافریند؛ دست‌ساز در پلاتین و آفریده برای جاودانگی.',
    buyNow: 'خرید اکنون',
  },
  en: {
    title: 'Sapheira — Sapphire Ring Journey',
    description: 'Sapheira — a four-section interactive sapphire ring journey.',
    brand: 'Sapheira',
    navAria: 'Primary navigation',
    navLinks: ['Home', 'Gemstones', 'Journal', 'About', 'Care'],
    searchAria: 'Search',
    accountAria: 'Account',
    langToggleLabel: 'فا',
    langToggleAria: 'تغییر زبان به فارسی',
    ghostWord: 'Sapphires',
    tagline: 'Rare blue sapphires, yours',
    scrollAria: 'Scroll to next section',
    addToCart: 'Add to Cart',
    categories: [
      'Sapphire Pendants.',
      'Oval Solitaires.',
      'Engagement Settings.',
      'Tennis Bracelet.',
      'Halo Diamond Studs.',
      'Halo Pendant.',
      'Bridal Bands.',
      'Private Viewing Rooms.',
      'Gift Collections.',
    ],
    boxAlt: 'Open navy velvet ring box holding the sapphire ring',
    headline: ['BRILLI', 'ANCE', 'IN B', ['LUE', ' FOR'], 'YOU.'],
    cardLeftTitle: 'Royal',
    cardLeftSub: 'Halo Setting',
    cardRightTitle: 'Oval Cut',
    cardRightSub: 'Oval Setting',
    cardRightAria: 'Open the Oval Cut ring',
    handAlt: 'Raised hand wearing the Sapheira oval sapphire ring',
    s4Title: 'Sapheira',
    s4Paragraph:
      "A rare blue. A timeless design. Sapheira brings together exceptional gemstones and masterly craftsmanship, creating fine jewellery for life's most meaningful moments, hand-set in platinum and made to last forever.",
    buyNow: 'Buy now',
  },
};

export const CATEGORY_COUNT = 9;

export const SEGMENT_DURATIONS = [1900, 750, 500, 3450] as const;

export const MIN_STEP_INTERVAL = 1100;

export const GEOM = {
  ring1BoxSize: 1000,
  ring1StoneX: (1013 / 2048) * 1000,
  ring1StoneY: (800 / 2048) * 1000,
  ring1VisibleWidthRatio: 1772 / 2048,

  boxStoneXRatio: 1020 / 2048,
  boxStoneYRatio: 1059 / 2048,
  boxRingWidthRatio: 721 / 2048,

  haloStoneXRatio: 516 / 1024,
  haloStoneYRatio: 644 / 1024,
  ovalCardStoneXRatio: 490 / 1024,
  ovalCardStoneYRatio: 618 / 1024,
  ovalCardRingWidthRatio: 676 / 1024,

  ring2BoxSize: 1000,
  ring2StoneX: (1016 / 2048) * 1000,
  ring2StoneY: (997 / 2048) * 1000,
  ring2VisibleWidthRatio: 1732 / 2048,
  ring2StoneWidthRatio: 700 / 2048,

  handSrcW: 1360,
  handSrcH: 2048,
  handStoneSrcX: 856,
  handStoneSrcY: 782,
  handStoneSrcW: 80,
  handArmBottomCenterSrcX: 602,
} as const;

export interface FrameLayout {
  isMob: boolean;
  W: number;
  H: number;
  vw: number;
  vh: number;
  s: number;
  ox: number;
  oy: number;
  r1StartX: number;
  r1StartY: number;
  r1StartW: number;
  boxX: number;
  boxY: number;
  boxW: number;
  cardL: { x: number; y: number; w: number; h: number };
  cardR: { x: number; y: number; w: number; h: number };
  ovalEndSize: number;
  ovalEndStoneX: number;
  ovalEndStoneY: number;
  handFinalX: number;
  handFinalY: number;
  handH: number;
  handStartDrop: number;
}

export function computeLayout(vw: number, vh: number): FrameLayout {
  const isMob = vw < 820 || vw < vh * 0.9;
  const W = isMob ? 390 : 1440;
  const H = isMob ? 844 : 900;
  const s = Math.min(vw / W, vh / H);
  const ox = (vw - W * s) / 2;
  const oy = (vh - H * s) / 2;

  return {
    isMob,
    W,
    H,
    vw,
    vh,
    s,
    ox,
    oy,
    r1StartX: isMob ? 192 : 718,
    r1StartY: isMob ? 420 : 470,
    r1StartW: isMob ? 347 : 809,
    boxX: isMob ? 121 : 108,
    boxY: isMob ? 377 : 24,
    boxW: isMob ? 340 : 888,
    cardL: isMob
      ? { x: 16, y: 24, w: 358, h: 392 }
      : { x: 58, y: 40, w: 649, h: 820 },
    cardR: isMob
      ? { x: 16, y: 428, w: 358, h: 392 }
      : { x: 734, y: 40, w: 647, h: 820 },
    ovalEndSize: isMob ? 430 : 1000,
    ovalEndStoneX: isMob ? 195 : 720,
    ovalEndStoneY: isMob ? 440 : 470,
    handFinalX: isMob ? -10 : -20,
    handFinalY: isMob ? 360 : -40,
    handH: isMob ? 560 : 1010,
    handStartDrop: isMob ? 260 : 360,
  };
}

export const clamp = (v: number, min = 0, max = 1) =>
  v < min ? min : v > max ? max : v;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const sub = (u: number, a: number, b: number) => clamp((u - a) / (b - a));

export const cubic = (t: number) => 1 - (1 - t) ** 3;

export const quad = (t: number) => 1 - (1 - t) ** 2;

export const expo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - 2 ** (-10 * t));

export const inout = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const GREY_RGB: [number, number, number] = [185, 192, 207]; // #b9c0cf
export const INK_RGB: [number, number, number] = [7, 13, 28]; // #070d1c
export const ACCENT_RGB: [number, number, number] = [30, 58, 138]; // #1e3a8a

export function lerpGreyTo(target: [number, number, number], t: number): string {
  const c = clamp(t);
  const r = (GREY_RGB[0] + (target[0] - GREY_RGB[0]) * c + 0.5) | 0;
  const g = (GREY_RGB[1] + (target[1] - GREY_RGB[1]) * c + 0.5) | 0;
  const b = (GREY_RGB[2] + (target[2] - GREY_RGB[2]) * c + 0.5) | 0;
  return `rgb(${r},${g},${b})`;
}
