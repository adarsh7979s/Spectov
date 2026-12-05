// ========================================================
// Minimalist Dynamic UI Primitives (Light Architectural Stone)
// ========================================================
import React, { useLayoutEffect, useRef, useState } from 'react';

export const SlidingCounter: React.FC<{
  value: number | string;
  prefix?: string;
  suffix?: string;
  className?: string;
}> = ({ value, prefix = '', suffix = '', className = '' }) => (
  <span
    key={String(value)}
    className={`inline-block tabular-nums font-mono animate-digit-pop ${className}`}
  >
    {prefix}
    {value}
    {suffix}
  </span>
);

export interface GlideTabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  activeTextClass?: string;
}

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
      className={`relative inline-flex items-center rounded-lg bg-[#E3E3DE] border border-[#141414]/[0.1] p-0.5 select-none ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-0.5 bottom-0.5 rounded-md bg-white border border-[#141414]/[0.1] shadow-sm transition-all duration-300 ease-spring pointer-events-none"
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
                ? opt.activeTextClass || 'text-[#141414]'
                : 'text-[#6B6B66] hover:text-[#141414]'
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

export const SectionIndex: React.FC<{
  index: string;
  label: string;
  rightSlot?: React.ReactNode;
}> = ({ index, label, rightSlot }) => (
  <div className="flex items-center gap-3 w-full">
    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1351AA] whitespace-nowrap">
      [ {index} — {label} ]
    </span>
    <span className="flex-1 h-px bg-[#141414]/[0.12]" />
    {rightSlot}
  </div>
);
