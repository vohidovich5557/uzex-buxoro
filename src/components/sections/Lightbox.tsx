'use client';

import Image from 'next/image';
import { AnimatePresence, m as motion, useReducedMotion } from 'motion/react';
import { useLenis } from '@/components/providers/SmoothScroll';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';

export interface LightboxPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Accessible photo lightbox: Esc closes, ←/→ navigate, focus is trapped and restored. */
export default function Lightbox({
  photos,
  index,
  onChange,
  onClose,
  labels,
}: {
  photos: LightboxPhoto[];
  index: number | null;
  onChange: (i: number) => void;
  onClose: () => void;
  labels: {
    close: string;
    prev: string;
    next: string;
    counter: (current: number, total: number) => string;
  };
}) {
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDivElement>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>('button')?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      opener?.focus?.();
    };
  }, [open, lenis]);

  useEffect(() => {
    if (index === null) return;
    const i = index;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChange((i + 1) % photos.length);
      else if (e.key === 'ArrowLeft') onChange((i - 1 + photos.length) % photos.length);
      else if (e.key === 'Tab') {
        const list = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button') ?? []);
        if (!list.length) return;
        const first = list[0]!;
        const last = list[list.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, onChange, onClose, photos.length]);

  const photo = index !== null ? photos[index] : null;

  return createPortal(
    <AnimatePresence>
      {photo && index !== null ? (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt}
          className="bg-navy-900/95 fixed inset-0 z-[80] flex flex-col backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          data-lenis-prevent
        >
          <div className="flex h-[72px] shrink-0 items-center justify-between px-5 md:px-8">
            <p className="nums text-sm font-semibold text-slate-300" aria-live="polite">
              {labels.counter(index + 1, photos.length)}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              className="tap border-ivory/25 text-ivory grid h-11 w-11 place-items-center rounded-full border hover:border-teal-300 hover:text-teal-300"
            >
              <SvgIcon icon={X} size={22} />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20"
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={photo.src}
                className="relative flex max-h-full w-full max-w-6xl flex-col items-center"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1280px) 1152px, 100vw"
                  className="max-h-[calc(100svh-200px)] w-auto rounded-[14px] object-contain"
                />
                <figcaption className="font-display text-ivory mt-4 text-center text-lg">
                  {photo.alt}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            <button
              type="button"
              onClick={() => onChange((index - 1 + photos.length) % photos.length)}
              aria-label={labels.prev}
              className="tap border-ivory/25 bg-navy-900/60 text-ivory absolute bottom-[-64px] left-5 grid h-12 w-12 place-items-center rounded-full border hover:border-teal-300 hover:text-teal-300 md:top-1/2 md:bottom-auto md:left-6 md:-translate-y-1/2"
            >
              <SvgIcon icon={ChevronLeft} size={24} />
            </button>
            <button
              type="button"
              onClick={() => onChange((index + 1) % photos.length)}
              aria-label={labels.next}
              className="tap border-ivory/25 bg-navy-900/60 text-ivory absolute right-5 bottom-[-64px] grid h-12 w-12 place-items-center rounded-full border hover:border-teal-300 hover:text-teal-300 md:top-1/2 md:right-6 md:bottom-auto md:-translate-y-1/2"
            >
              <SvgIcon icon={ChevronRight} size={24} />
            </button>
          </div>
          <div className="h-20 shrink-0 md:h-10" />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
