'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, domMax, LazyMotion, m as motion, useReducedMotion } from 'motion/react';
import { useLocale } from 'next-intl';
import { useT } from '@/components/providers/Strings';
import { useEffect, useId, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { ArrowRight, Check, ChevronRight, Loader2, Phone, Send } from 'lucide-react';
import { SvgIcon } from '@/components/ui/SvgIcon';
import { TodoValue } from '@/components/ui/TodoValue';
import { LEAD_PRESET_EVENT } from '@/components/providers/SmoothScroll';
import { errorKeyFor, leadFormSchema, serviceIds, type LeadServiceId } from '@/lib/lead-schema';
import { cn } from '@/lib/cn';
import { PhoneInput } from './PhoneInput';
import { FormSuccess } from './FormSuccess';

type FormIn = z.input<typeof leadFormSchema>;
type FormOut = z.output<typeof leadFormSchema>;
type Status = 'idle' | 'sending' | 'success' | 'error' | 'rate';

const isServiceId = (v: unknown): v is LeadServiceId =>
  typeof v === 'string' && (serviceIds as readonly string[]).includes(v);

export function LeadForm({
  services,
  defaultService,
  phone,
}: {
  services: Array<{ id: LeadServiceId; label: string }>;
  defaultService?: LeadServiceId;
  /** Company phone for the error banner (null while TODO). */
  phone: { display: string; href: string } | null;
}) {
  const t = useT('form');
  const locale = useLocale();
  const reduce = useReducedMotion();
  const uid = useId();
  const startedAt = useRef<number>(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(leadFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      phone: '',
      service: (defaultService ?? '') as LeadServiceId,
      contactMethod: 'call',
      message: '',
      consent: false as unknown as true,
    },
  });

  // Time-trap start + service preselect from ?service=… or from in-page CTA links.
  useEffect(() => {
    startedAt.current = Date.now();
    const fromUrl = new URLSearchParams(window.location.search).get('service');
    if (isServiceId(fromUrl)) setValue('service', fromUrl);
    const onPreset = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      if (isServiceId(v)) setValue('service', v, { shouldValidate: true });
    };
    window.addEventListener(LEAD_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(LEAD_PRESET_EVENT, onPreset);
  }, [setValue]);

  async function onSubmit(values: FormOut) {
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...values,
          phone: values.phone,
          locale,
          page: window.location.pathname.slice(0, 200),
          website: honeypot.current?.value ?? '',
          startedAt: startedAt.current,
        }),
      });
      if (res.status === 429) return setStatus('rate');
      const data = (await res.json().catch(() => ({ ok: false }))) as { ok: boolean };
      setStatus(res.ok && data.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  function again() {
    reset();
    startedAt.current = Date.now();
    setStatus('idle');
    requestAnimationFrame(() => setFocus('name'));
  }

  const err = (field: keyof FormIn) => {
    const e = errors[field];
    return e ? t(`err.${errorKeyFor(field)}`) : undefined;
  };
  const id = (f: string) => `${uid}-${f}`;
  const sending = status === 'sending';

  return (
    <LazyMotion features={domMax}>
      <motion.div layout={!reduce} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
        <AnimatePresence mode="wait" initial={false}>
          {status === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <FormSuccess
                title={t('successTitle')}
                text={t('successText')}
                again={t('again')}
                onAgain={again}
              />
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
              transition={{ duration: 0.3 }}
              className="relative grid gap-5"
              aria-busy={sending}
            >
              {/* Name */}
              <div>
                <div className="field">
                  <input
                    id={id('name')}
                    type="text"
                    autoComplete="name"
                    placeholder=" "
                    maxLength={60}
                    className="field-input"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={id('name-err')}
                    {...register('name')}
                  />
                  <label htmlFor={id('name')} className="field-label">
                    {t('name')}
                  </label>
                </div>
                <FieldError id={id('name-err')} message={err('name')} />
              </div>

              {/* Phone */}
              <div>
                <div className="field">
                  <Controller
                    control={control}
                    name="phone"
                    render={({ field }) => (
                      <PhoneInput
                        id={id('phone')}
                        ref={field.ref}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        className="field-input nums"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={id('phone-err')}
                      />
                    )}
                  />
                  <label htmlFor={id('phone')} className="field-label">
                    {t('phone')}
                  </label>
                </div>
                <FieldError id={id('phone-err')} message={err('phone')} />
              </div>

              {/* Service */}
              <div>
                <div className="field">
                  <select
                    id={id('service')}
                    className="field-input"
                    aria-invalid={Boolean(errors.service)}
                    aria-describedby={id('service-err')}
                    {...register('service')}
                  >
                    <option value="" disabled>
                      {t('servicePlaceholder')}
                    </option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <label htmlFor={id('service')} className="field-label field-label-fixed">
                    {t('service')}
                  </label>
                  <SvgIcon
                    icon={ChevronRight}
                    size={18}
                    className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 rotate-90 text-slate-300"
                  />
                </div>
                <FieldError id={id('service-err')} message={err('service')} />
              </div>

              {/* Contact method */}
              <fieldset>
                <legend className="mb-3 text-sm font-semibold text-slate-300">
                  {t('contactMethod')}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {(['call', 'telegram'] as const).map((m) => (
                    <label
                      key={m}
                      className="tap bg-navy-700 relative flex min-h-12 cursor-pointer items-center gap-3 rounded-[6px] border border-slate-300/30 px-4 transition-colors has-[:checked]:border-teal-300 has-[:checked]:bg-teal-300/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-300"
                    >
                      <input
                        type="radio"
                        value={m}
                        className="peer sr-only"
                        {...register('contactMethod')}
                      />
                      <span
                        aria-hidden
                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px] border-slate-300 peer-checked:border-teal-300 after:h-2.5 after:w-2.5 after:scale-0 after:rounded-full after:bg-teal-300 after:transition-transform peer-checked:after:scale-100"
                      />
                      <SvgIcon
                        icon={m === 'call' ? Phone : Send}
                        size={18}
                        className="hidden shrink-0 text-teal-300 sm:block"
                      />
                      <span className="font-semibold">
                        {m === 'call' ? t('contactMethodCall') : t('contactMethodTelegram')}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Message */}
              <div>
                <div className="field">
                  <textarea
                    id={id('message')}
                    placeholder=" "
                    rows={4}
                    maxLength={500}
                    className="field-input"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={id('message-err')}
                    {...register('message')}
                  />
                  <label htmlFor={id('message')} className="field-label">
                    {t('message')}
                  </label>
                </div>
                <FieldError id={id('message-err')} message={err('message')} />
              </div>

              {/* Honeypot — hidden from people and assistive tech */}
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={id('website')}>{t('honeypot')}</label>
                <input
                  ref={honeypot}
                  id={id('website')}
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </div>

              {/* Consent */}
              <div>
                <label className="text-ivory/90 flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={id('consent-err')}
                    {...register('consent')}
                  />
                  <span
                    aria-hidden
                    className={cn(
                      'bg-navy-700 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[4px] border-[1.5px] text-transparent transition-colors peer-checked:border-teal-300 peer-checked:bg-teal-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-300',
                      errors.consent ? 'border-error' : 'border-slate-300/60',
                    )}
                  >
                    <SvgIcon icon={Check} size={16} />
                  </span>
                  <span>{t('consent')}</span>
                </label>
                <FieldError id={id('consent-err')} message={err('consent')} />
              </div>

              {(status === 'error' || status === 'rate') && (
                <div
                  role="alert"
                  className="border-error/60 bg-error/10 rounded-[6px] border p-4 text-sm"
                >
                  <p className="text-ivory">{status === 'rate' ? t('errorRate') : t('error')}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {status === 'error' ? (
                      <button type="submit" className="ghost-link min-h-11 text-teal-300">
                        {t('retry')}
                      </button>
                    ) : null}
                    {phone ? (
                      <a
                        href={phone.href}
                        className="nums text-ivory inline-flex min-h-11 items-center gap-2 font-semibold"
                      >
                        <SvgIcon icon={Phone} size={16} className="text-teal-300" />
                        {phone.display}
                      </a>
                    ) : (
                      <TodoValue label="phone" />
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="btn btn-primary mt-2 w-full disabled:cursor-wait disabled:opacity-80"
              >
                {sending ? (
                  <>
                    <SvgIcon icon={Loader2} size={18} className="animate-spin" />
                    <span>{t('sending')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('submit')}</span>
                    <SvgIcon icon={ArrowRight} size={18} className="btn-arrow" />
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </LazyMotion>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={id} aria-live="polite" className="text-ivory text-sm">
      {message ? (
        <span className="mt-2 inline-flex items-center gap-2">
          <span aria-hidden className="bg-error h-2 w-2 shrink-0 rounded-full" />
          {message}
        </span>
      ) : null}
    </p>
  );
}
