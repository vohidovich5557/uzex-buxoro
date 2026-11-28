'use client';

import { useId, useState } from 'react';
import { Icon } from './Icon';
import { cn } from '@/lib/cn';

/**
 * FAQ accordion: question in Playfair 600, plus icon rotates to ×, height animates
 * (grid-rows 0fr → 1fr), teal left rule on the open item. Keyboard accessible buttons.
 */
export function Accordion({
  items,
  light,
}: {
  items: Array<{ q: string; a: string }>;
  light?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <ul
      className={cn(
        'divide-y',
        light
          ? 'divide-ink-900/10 border-ink-900/10 border-y'
          : 'divide-ivory/10 border-ivory/10 border-y',
      )}
    >
      {items.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${base}-q${i}`;
        const panelId = `${base}-a${i}`;
        return (
          <li key={i} className="relative">
            <span
              aria-hidden
              className={cn(
                'absolute top-0 bottom-0 left-0 w-[3px] origin-top bg-teal-500 transition-transform duration-500 ease-[var(--ease-out-expo)]',
                isOpen ? 'scale-y-100' : 'scale-y-0',
              )}
            />
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="faq-row flex w-full items-center justify-between gap-6 py-6 pr-2 pl-5 text-left transition-colors duration-300 md:pl-8"
              >
                <span className="font-display text-[1.25rem] leading-snug font-semibold md:text-[1.5rem]">
                  {item.q}
                </span>
                <span
                  className={cn(
                    'grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors',
                    light ? 'border-teal-600/40 text-teal-600' : 'border-teal-300/40 text-teal-300',
                    isOpen && (light ? 'bg-teal-600 !text-white' : 'bg-teal-600 !text-white'),
                  )}
                >
                  <Icon
                    name="Plus"
                    size={20}
                    className={cn(
                      'faq-icon transition-transform duration-300',
                      isOpen && 'rotate-45',
                    )}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={cn(
                'grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)]',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <p
                  className={cn(
                    'max-w-3xl pr-16 pb-7 pl-5 md:pl-8',
                    light ? 'text-ink-900/80' : 'text-slate-300',
                  )}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
