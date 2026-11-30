'use client';

import { AnimatePresence, m as motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Gavel,
  Landmark,
  MessageCircleQuestion,
  PackageCheck,
  RectangleHorizontal,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import type { LeadServiceId } from '@/lib/lead-schema';
import { cn } from '@/lib/cn';

const icons: Record<LeadServiceId, LucideIcon> = {
  sell: TrendingUp,
  buy: PackageCheck,
  plate: RectangleHorizontal,
  auction: Gavel,
  state: Landmark,
  other: MessageCircleQuestion,
};

type Option = { id: LeadServiceId; label: string };

/**
 * Custom service picker (WAI-ARIA "select-only combobox"): a button that opens a listbox.
 * Keyboard: ↑/↓/Home/End move, Enter/Space pick, Esc closes, typing jumps to an option.
 */
export const ServiceSelect = forwardRef<
  HTMLButtonElement,
  {
    id: string;
    label: string;
    placeholder: string;
    options: Option[];
    value: string;
    onChange: (v: LeadServiceId) => void;
    onBlur: () => void;
    invalid?: boolean;
    describedBy?: string;
  }
>(function ServiceSelect(
  { id, label, placeholder, options, value, onChange, onBlur, invalid, describedBy },
  ref,
) {
  const reduce = useReducedMotion();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [upward, setUpward] = useState(false);
  const typed = useRef({ text: '', at: 0 });

  const selectedIndex = options.findIndex((o) => o.id === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const setRefs = (el: HTMLButtonElement | null) => {
    buttonRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  const openList = useCallback(
    (index?: number) => {
      // Open upward when there isn't room for the panel below the field.
      const rect = buttonRef.current?.getBoundingClientRect();
      if (rect) setUpward(window.innerHeight - rect.bottom < 380 && rect.top > 380);
      setActive(index ?? Math.max(selectedIndex, 0));
      setOpen(true);
    },
    [selectedIndex],
  );

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }, []);

  const pick = (i: number) => {
    const o = options[i];
    if (o) onChange(o.id);
    close();
  };

  // Click / tap outside closes (and counts as leaving the field).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        onBlur();
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, onBlur]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, listId]);

  function typeahead(key: string) {
    const now = Date.now();
    typed.current.text =
      (now - typed.current.at > 600 ? '' : typed.current.text) + key.toLowerCase();
    typed.current.at = now;
    const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
    if (i >= 0) {
      if (open) setActive(i);
      else openList(i);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.min(a + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.max(a - 1, 0));
        break;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case 'End':
        if (open) {
          e.preventDefault();
          setActive(last);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) pick(active);
        else openList();
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          close();
        }
        break;
      case 'Tab':
        if (open) pick(active);
        break;
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(e.key);
    }
  }

  const SelectedIcon = selected ? icons[selected.id] : null;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={setRefs}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-labelledby={`${id}-label ${id}`}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (!rootRef.current?.contains(e.relatedTarget as Node)) {
            setOpen(false);
            onBlur();
          }
        }}
        className={cn(
          'field-input service-select flex items-center gap-3 pr-12 text-left',
          open && 'is-open',
        )}
      >
        {SelectedIcon && (
          <SvgIcon icon={SelectedIcon} size={18} className="shrink-0 text-teal-300" />
        )}
        <span className={cn('truncate', !selected && 'text-slate-300/70')}>
          {selected ? selected.label : placeholder}
        </span>
      </button>
      <span id={`${id}-label`} className="field-label field-label-fixed">
        {label}
      </span>
      <SvgIcon
        icon={ChevronDown}
        size={18}
        className={cn(
          'pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 transition-transform duration-300',
          open ? 'rotate-180 text-teal-300' : 'text-slate-300',
        )}
      />

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-labelledby={`${id}-label`}
            tabIndex={-1}
            data-lenis-prevent
            initial={{ opacity: 0, y: reduce ? 0 : upward ? 8 : -8, scale: reduce ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : upward ? 4 : -4, scale: reduce ? 1 : 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'service-select-panel absolute inset-x-0 z-30 max-h-[360px] overflow-y-auto overscroll-contain p-1.5',
              upward ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top',
            )}
          >
            {options.map((o, i) => {
              const Icon = icons[o.id];
              const isSelected = o.id === value;
              const isActive = i === active;
              return (
                <li
                  key={o.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActive(i)}
                  // mousedown would blur the button first; keep focus on it.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(i)}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 transition-colors duration-150',
                    isActive ? 'bg-ivory/[0.07]' : 'bg-transparent',
                    isSelected ? 'text-ivory' : 'text-ivory/85',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border transition-colors duration-150',
                      isSelected
                        ? 'border-teal-300/60 bg-teal-300/15 text-teal-300'
                        : isActive
                          ? 'border-ivory/15 bg-ivory/[0.06] text-teal-300'
                          : 'border-ivory/10 bg-navy-900/40 text-slate-300',
                    )}
                  >
                    <SvgIcon icon={Icon} size={18} />
                  </span>
                  <span className="flex-1 leading-snug font-semibold">{o.label}</span>
                  <SvgIcon
                    icon={Check}
                    size={18}
                    className={cn(
                      'shrink-0 text-teal-300 transition-opacity duration-150',
                      isSelected ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
});
