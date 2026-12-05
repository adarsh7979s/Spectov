// ========================================================
// Minimalist Dynamic UI Primitives (Zero External Deps)
// Spring-interpolated GlideTabs, SlidingCounter & Index Tags
// ========================================================
import React, { useLayoutEffect, useRef, useState } from 'react';

/**
 * Animated tabular counter that ticks cleanly on value updates
 */
export const SlidingCounter: React.FC<{
  value: number | string;
  prefix?: string;
  suffix?: string;
  className?: string;
}> = ({ value, prefix = '', suffix = '', className = '' }) => {
  return (
    <span
      key={String(value)}
      className={`inline-block tabular-nums font-mono animate-digit-pop ${className}`}
    >
      {prefix}
      {value}
      {suffix}
    </span>
  );
};

export interface GlideTabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  activeTextClass?: string;
}

/**
 * Spring-sliding segmented pill tabs inspired by 21st.dev Glide / Vercel tabs
 */
export function GlideTabs<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  className = ''
}: {
  options: Array<GlideTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  size?: 'xs' | 'sm';
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0
  });

  useLayoutEffect(() => {
    const activeBtn = btnRefs.current[value];
    if (activeBtn) {
      setPillStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        opacity: 1
      });
    }
  }, [value, options.length]);

  const padCls = size === 'xs' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center rounded-lg bg-[#07080A] border border-white/[0.09] p-0.5 select-none ${className}`}
    >
      {/* Spring-sliding active indicator */}
      <span
        aria-hidden="true"
        className="absolute top-0.5 bottom-0.5 rounded-md bg-[#1B1E26] border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 ease-spring pointer-events-none"
        style={{
          transform: `translateX(${pillStyle.left - 2}px)`,
          width: `${pillStyle.width}px`,
          opacity: pillStyle.opacity
        }}
      />

      {options.map(opt => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={el => {
              btnRefs.current[opt.id] = el;
            }}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative z-10 flex items-center gap-1.5 rounded-md font-medium transition-colors duration-200 ${padCls} ${
              isActive
                ? opt.activeTextClass || 'text-[#FAFAFA]'
                : 'text-[#8E929B] hover:text-[#D4D4D8]'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Swiss/Architectural section header rule (`01 — DATA CONNECT  ─────────`)
 */
export const SectionIndex: React.FC<{
  index: string;
  label: string;
  rightSlot?: React.ReactNode;
}> = ({ index, label, rightSlot }) => (
  <div className="flex items-center gap-3 w-full">
    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8913C] whitespace-nowrap">
      [ {index} — {label} ]
    </span>
    <span className="flex-1 h-px bg-white/[0.09]" />
    {rightSlot}
  </div>
);
