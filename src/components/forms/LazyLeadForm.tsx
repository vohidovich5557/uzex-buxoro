'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { LEAD_PRESET_EVENT } from '@/components/providers/SmoothScroll';
import type { LeadForm as LeadFormType } from './LeadForm';

type Props = React.ComponentProps<typeof LeadFormType>;

/** Placeholder with the form's footprint (no layout shift when the real form mounts). */
function Skeleton() {
  return (
    <div aria-hidden className="grid gap-5">
      {[52, 52, 52, 76, 120, 48].map((h, i) => (
        <div
          key={i}
          className="bg-navy-700/70 rounded-[6px] border border-slate-300/20"
          style={{ height: h }}
        />
      ))}
      <div className="mt-2 h-12 rounded-[6px] bg-green-600/40" />
    </div>
  );
}

const LeadForm = dynamic(() => import('./LeadForm').then((m) => m.LeadForm), {
  ssr: false,
  loading: Skeleton,
});

/**
 * Keeps react-hook-form + zod out of the first-load bundle: the real form loads when it
 * comes within ~800 px of the viewport, on #request / ?service= deep links, or when a
 * "request this service" link is clicked.
 */
export function LazyLeadForm(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (location.hash === '#request' || new URLSearchParams(location.search).has('service')) {
      setLoad(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setLoad(true), {
      rootMargin: '800px 0px',
    });
    io.observe(el);
    const onPreset = () => setLoad(true);
    window.addEventListener(LEAD_PRESET_EVENT, onPreset);
    return () => {
      io.disconnect();
      window.removeEventListener(LEAD_PRESET_EVENT, onPreset);
    };
  }, []);

  return <div ref={ref}>{load ? <LeadForm {...props} /> : <Skeleton />}</div>;
}
