/**
 * 品牌标记：一张 2×2 的方格纸，右下角那一格被荧光笔涂满。
 * 对应「面积 / 单位方格 / 母题」的视觉母体。
 */
export default function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="24" height="24" rx="2.5" fill="#ffffff" stroke="#16223c" strokeWidth="1.7" />
      <path d="M14 2.6v22.8M2.6 14h22.8" stroke="#16223c" strokeWidth="1.1" opacity="0.4" />
      <rect x="15.2" y="15.2" width="9.6" height="9.6" rx="1" fill="#d97706" />
    </svg>
  );
}
