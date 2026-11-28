'use client';

import { AnimatePresence, m as motion, useReducedMotion } from 'motion/react';
import { useLenis } from '@/components/providers/SmoothScroll';
import { useLocale } from 'next-intl';
import { useT } from '@/components/providers/Strings';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hashHref, Link, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { ArrowRight, Phone, X } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import { Logo } from '@/components/ui/Logo';
import { TodoValue } from '@/components/ui/TodoValue';
import { BrandRule } from '@/components/ui/BrandRule';
import { company, isTodo, phoneHref } from '@/content/company';
import { ease } from '@/lib/motion';
import { LocaleSwitch } from './LocaleSwitch';
import { navItems, pagesWithForm } from './navItems';

/** Full-screen navy panel, links stagger in, big CTA and phone at the bottom. Traps focus, closes on Esc. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT('nav');
  const tu = useT('ui');
  const tc = useT('contact');
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Close on route change
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) onClose();
    lastPath.current = pathname;
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    const raf = requestAnimationFrame(() => focusables()[0]?.focus());
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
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
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      opener?.focus?.();
    };
  }, [open, onClose, lenis]);

  if (!mounted) return null;

  const item = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 32 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0.2 : 0.6, ease: ease.out } },
  };

  const ctaInPage = pagesWithForm.includes(pathname);

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={tu('mainNav')}
          className="bg-radial-navy fixed inset-0 z-[60] flex flex-col overflow-y-auto lg:hidden"
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: reduce ? 0.2 : 0.6, ease: ease.inOut }}
          data-lenis-prevent
        >
          <div
            aria-hidden
            className="bg-stars pointer-events-none absolute inset-0 opacity-[0.05]"
          />
          <div className="relative flex h-[72px] shrink-0 items-center justify-between px-5 md:px-8">
            <Link href="/" className="flex items-center gap-3" aria-label={tu('home')}>
              <Logo height={44} />
              <span className="font-display text-ivory text-lg font-bold">UZEX Buxoro</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label={tu('closeMenu')}
              className="tap border-ivory/20 text-ivory grid h-11 w-11 place-items-center rounded-full border"
            >
              <SvgIcon icon={X} size={22} />
            </button>
          </div>

          <motion.nav
            className="relative flex-1 px-5 pt-8 md:px-8"
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
            }}
          >
            <ul className="flex flex-col gap-1">
              {[{ key: 'home' as const, href: '/' as const, hash: undefined }, ...navItems].map(
                (n) => {
                  const cls =
                    'tap flex min-h-14 items-center justify-between border-b border-ivory/10 py-3 font-display text-[1.75rem] font-semibold text-ivory';
                  const inner = (
                    <>
                      {t(n.key)}
                      <SvgIcon icon={ArrowRight} size={20} className="text-teal-300" />
                    </>
                  );
                  return (
                    <motion.li key={n.key} variants={item}>
                      {n.hash ? (
                        <a
                          href={hashHref(locale, n.href, n.hash)}
                          onClick={onClose}
                          className={cls}
                        >
                          {inner}
                        </a>
                      ) : (
                        <Link href={n.href} onClick={onClose} className={cls}>
                          {inner}
                        </Link>
                      )}
                    </motion.li>
                  );
                },
              )}
            </ul>
            <motion.div variants={item} className="mt-8">
              <LocaleSwitch large />
            </motion.div>
          </motion.nav>

          <motion.div
            className="relative space-y-5 px-5 pt-8 pb-10 md:px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.5, duration: 0.4 } }}
          >
            <BrandRule animate={false} />
            {ctaInPage ? (
              <a href="#request" onClick={onClose} className="btn btn-primary w-full text-lg">
                {t('cta')}
                <SvgIcon icon={ArrowRight} size={18} className="btn-arrow" />
              </a>
            ) : (
              <a
                href={hashHref(locale, '/aloqa', 'request')}
                onClick={onClose}
                className="btn btn-primary w-full text-lg"
              >
                {t('cta')}
                <SvgIcon icon={ArrowRight} size={18} className="btn-arrow" />
              </a>
            )}
            <div className="flex items-center gap-3 text-slate-300">
              <SvgIcon icon={Phone} size={20} className="text-teal-300" />
              <span className="sr-only">{tc('phoneLabel')}: </span>
              {isTodo(company.phone) ? (
                <TodoValue label="phone" />
              ) : (
                <a
                  href={phoneHref(company.phone)}
                  className="nums text-ivory text-lg font-semibold"
                >
                  {company.phone}
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
