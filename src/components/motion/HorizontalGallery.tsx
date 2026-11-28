'use client';

import dynamic from 'next/dynamic';
import {
  m as motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import type { LightboxPhoto } from '@/components/sections/Lightbox';

export type GalleryPhoto = LightboxPhoto & { image: React.ReactNode };
import { cn } from '@/lib/cn';

const Lightbox = dynamic(() => import('@/components/sections/Lightbox'), { ssr: false });

export interface GalleryLabels {
  open: string;
  close: string;
  prev: string;
  next: string;
  counter: string; // "{current} / {total}"
}

function useDesktopMotion() {
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop && !reduce;
}

function PhotoCard({
  photo,
  index,
  onOpen,
  openLabel,
  drift,
  className,
}: {
  photo: GalleryPhoto;
  index: number;
  onOpen: (i: number) => void;
  openLabel: string;
  drift?: MotionValue<string>;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        'photo-card group bg-navy-700 relative overflow-hidden rounded-[24px]',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(index)}
        className="absolute inset-0 z-10 cursor-zoom-in"
        aria-label={`${openLabel}: ${photo.alt}`}
      />
      <motion.div
        className="absolute -inset-x-[5%] inset-y-0"
        style={drift ? { x: drift } : undefined}
      >
        {photo.image}
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,21,48,.15),rgba(11,21,48,.85))] opacity-70"
      />
      <div aria-hidden className="photo-overlay bg-navy-900/30 absolute inset-0 opacity-0" />
      {/* Caption repeats the image alt, so it is hidden from assistive tech (no double reading) */}
      <figcaption
        aria-hidden
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-7"
      >
        <span className="font-display text-ivory text-lg font-semibold md:text-2xl">
          {photo.alt}
        </span>
        <span
          aria-hidden
          className="border-ivory/40 text-ivory grid h-11 w-11 shrink-0 place-items-center rounded-full border"
        >
          <SvgIcon icon={ArrowUpRight} size={18} />
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * S10 — Desktop: vertical scroll moves a row of large photos horizontally (sticky track),
 * photos drift slightly inside their frames. Mobile: native swipe with scroll-snap.
 */
export function HorizontalGallery({
  photos,
  intro,
  labels,
}: {
  photos: GalleryPhoto[];
  intro: React.ReactNode;
  labels: GalleryLabels;
}) {
  const desktop = useDesktopMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (!desktop) return;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [desktop]);

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const drift = useTransform(scrollYProgress, [0, 1], ['3%', '-3%']);

  const close = useCallback(() => setOpen(null), []);
  const lightbox = (
    <Lightbox
      photos={photos}
      index={open}
      onChange={setOpen}
      onClose={close}
      labels={{
        close: labels.close,
        prev: labels.prev,
        next: labels.next,
        counter: (c, t) =>
          labels.counter.replace('{current}', String(c)).replace('{total}', String(t)),
      }}
    />
  );

  if (desktop) {
    return (
      <div ref={outerRef} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div
            ref={trackRef}
            className="flex items-center gap-8 pr-[8vw] pl-10 xl:pl-[max(2.5rem,calc((100vw-1240px)/2))]"
            style={{ x }}
          >
            <div className="w-[34vw] max-w-[460px] shrink-0">{intro}</div>
            {photos.map((p, i) => (
              <PhotoCard
                key={p.src}
                photo={p}
                index={i}
                onOpen={setOpen}
                openLabel={labels.open}
                drift={drift}
                className="aspect-[4/3] w-[min(58vw,calc(72vh*4/3))] shrink-0"
              />
            ))}
          </motion.div>
        </div>
        {lightbox}
      </div>
    );
  }

  return (
    <div className="py-20 md:py-28">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">{intro}</div>
      <div
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:gap-6 md:px-8"
        tabIndex={-1}
      >
        {photos.map((p, i) => (
          <PhotoCard
            key={p.src}
            photo={p}
            index={i}
            onOpen={setOpen}
            openLabel={labels.open}
            className="aspect-[4/5] w-[85vw] max-w-[560px] shrink-0 snap-center sm:aspect-[4/3]"
          />
        ))}
      </div>
      {lightbox}
    </div>
  );
}

/** Static grid + lightbox (About page "full office gallery"). */
export function GalleryGrid({ photos, labels }: { photos: GalleryPhoto[]; labels: GalleryLabels }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
        {photos.map((p, i) => (
          <motion.li
            key={p.src}
            className={cn(i === 0 && 'md:col-span-2')}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
          >
            <PhotoCard
              photo={p}
              index={i}
              onOpen={setOpen}
              openLabel={labels.open}
              className={cn('w-full', i === 0 ? 'aspect-[4/3] md:aspect-[16/8]' : 'aspect-[4/3]')}
            />
          </motion.li>
        ))}
      </ul>
      <Lightbox
        photos={photos}
        index={open}
        onChange={setOpen}
        onClose={close}
        labels={{
          close: labels.close,
          prev: labels.prev,
          next: labels.next,
          counter: (c, t) =>
            labels.counter.replace('{current}', String(c)).replace('{total}', String(t)),
        }}
      />
    </>
  );
}
