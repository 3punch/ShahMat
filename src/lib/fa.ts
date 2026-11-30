/** ابزارهای نمایش فارسی */
const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** نام کوتاه سپاه برای عنوان‌ها: «سپاه طلایی» را خود عنوان اضافه می‌کند */
export function sideTitle(side: 'gold' | 'azure'): string {
  return side === 'gold' ? 'طلایی' : 'لاجوردی';
}

export function sideName(side: 'gold' | 'azure'): string {
  return `سپاه ${sideTitle(side)}`;
}
