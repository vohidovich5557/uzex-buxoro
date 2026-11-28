'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import { cn } from '@/lib/cn';

export interface VideoSources {
  desktop: { mp4: string; webm?: string };
  mobile?: { mp4: string; webm?: string };
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

function canLoadVideo() {
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (!conn) return true;
  if (conn.saveData) return false;
  return !/(^|-)2g$/.test(conn.effectiveType ?? '');
}

/**
 * Decorative moving background. Starts as the poster image (LCP, preloaded); the video
 * loads after `load`, only on fast connections and when visible, then fades in over 800 ms.
 * Without video files (or with reduced motion) the still photo gets a Ken Burns effect.
 * Includes a pause/play button and pauses itself when off-screen.
 */
export function VideoBackground({
  poster,
  video,
  labels,
  className,
  objectPosition = '50% 50%',
}: {
  /** Server-rendered <Image> (keeps next/image's client code out of the bundle). */
  poster: React.ReactNode;
  video?: VideoSources | null;
  labels: { pause: string; play: string };
  className?: string;
  objectPosition?: string;
}) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<{ mp4: string; webm?: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  // Decide whether to load the video at all.
  useEffect(() => {
    if (!video || reduce) return;
    const start = () => {
      if (!canLoadVideo()) return;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      setSrc(mobile && video.mobile ? video.mobile : video.desktop);
    };
    if (document.readyState === 'complete') start();
    else {
      window.addEventListener('load', start, { once: true });
      return () => window.removeEventListener('load', start);
    }
  }, [video, reduce]);

  // Track visibility to save battery.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), {
      threshold: 0.01,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play / pause the video.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;
    if (visible && !paused) v.play().catch(() => undefined);
    else v.pause();
  }, [visible, paused, src, ready]);

  const kenBurns = !reduce && (!video || !src);

  return (
    <div
      ref={wrapRef}
      className={cn('absolute inset-0 overflow-hidden', className)}
      aria-hidden={false}
    >
      <div
        className={cn('absolute inset-0', kenBurns && 'ken-burns')}
        style={
          kenBurns ? { animationPlayState: paused || !visible ? 'paused' : 'running' } : undefined
        }
        aria-hidden
      >
        {poster}
      </div>

      {src ? (
        <video
          ref={videoRef}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-800 ease-out',
            ready ? 'opacity-100' : 'opacity-0',
          )}
          style={{ objectPosition }}
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          aria-hidden
          tabIndex={-1}
          onCanPlayThrough={() => setReady(true)}
        >
          {src.webm ? <source src={src.webm} type="video/webm" /> : null}
          <source src={src.mp4} type="video/mp4" />
        </video>
      ) : null}

      {!reduce ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? labels.play : labels.pause}
          aria-pressed={paused}
          className="tap border-ivory/30 bg-navy-900/50 text-ivory absolute right-4 bottom-4 z-20 grid h-11 w-11 place-items-center rounded-full border backdrop-blur-md transition-colors hover:border-teal-300 hover:text-teal-300 md:right-8 md:bottom-8"
        >
          <SvgIcon icon={paused ? Play : Pause} size={18} />
        </button>
      ) : null}
    </div>
  );
}
