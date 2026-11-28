'use client';

import { m as motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useLocale } from 'next-intl';
import { useT } from '@/components/providers/Strings';
import { useCallback, useRef, useState } from 'react';
import { hashHref, Link, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Logo } from '@/components/ui/Logo';
import { Menu } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { cn } from '@/lib/cn';
import { ease } from '@/lib/motion';
import { LocaleSwitch } from './LocaleSwitch';
import { MobileMenu } from './MobileMenu';
import { ScrollProgress } from './ScrollProgress';
import { navItems, pagesWithForm } from './navItems';

export function Header() {
  const t = useT('nav');
  const tu = useT('ui');
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  // Only touch React state when a value flips (scroll fires every frame on mobile).
  const state = useRef({ scrolled: false, hidden: false });
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    const nextScrolled = v > 40;
    if (nextScrolled !== state.current.scrolled) {
      state.current.scrolled = nextScrolled;
      setScrolled(nextScrolled);
    }
    if (open) return;
    let nextHidden = state.current.hidden;
    if (v > prev && v > 240) nextHidden = true;
    else if (v < prev - 2 || v < 240) nextHidden = false;
    if (nextHidden !== state.current.hidden) {
      state.current.hidden = nextHidden;
      setHidden(nextHidden);
    }
  });

  const ctaHref = pagesWithForm.includes(pathname)
    ? '#request'
    : hashHref(locale, '/aloqa', 'request');

  return (
    <>
      <motion.header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
          scrolled
            ? 'border-ivory/10 border-b bg-[rgba(11,21,48,.72)] backdrop-blur-[14px]'
            : 'border-b border-transparent bg-transparent',
        )}
        animate={{ y: hidden && !reduce ? '-100%' : '0%' }}
        transition={{ duration: 0.4, ease: ease.out }}
      >
        <ScrollProgress />
        <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-4 px-5 md:px-8 lg:px-10">
          <Link href="/" className="logo-wrap flex items-center gap-3" aria-label={tu('home')}>
            <span className="logo-shine block">
              <Logo height={44} />
            </span>
            <span className="font-display text-ivory text-lg font-bold tracking-wide whitespace-nowrap sm:text-xl">
              UZEX Buxoro
            </span>
          </Link>

          <nav aria-label={tu('mainNav')} className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-9">
              {navItems.map((item) => {
                const active = item.match?.includes(pathname);
                return (
                  <li key={item.key}>
                    {item.hash ? (
                      <a href={hashHref(locale, item.href, item.hash)} className="nav-link">
                        {t(item.key)}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="nav-link"
                        aria-current={active ? 'page' : undefined}
                      >
                        {t(item.key)}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <LocaleSwitch className="hidden sm:flex" />
            <div className="hidden lg:block">
              <MagneticButton>
                <a
                  href={ctaHref}
                  className="btn btn-primary !min-h-11 !px-5 !py-2.5 text-[0.9375rem]"
                >
                  {t('cta')}
                </a>
              </MagneticButton>
            </div>
            <button
              type="button"
              className="tap border-ivory/20 text-ivory grid h-11 w-11 place-items-center rounded-full border lg:hidden"
              aria-label={tu('openMenu')}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <SvgIcon icon={Menu} size={22} />
            </button>
          </div>
        </div>
      </motion.header>
      <MobileMenu open={open} onClose={close} />
    </>
  );
}
