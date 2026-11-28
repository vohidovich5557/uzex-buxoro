'use client';

import { forwardRef } from 'react';
import { formatUzPhone } from '@/lib/phone';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string;
  onChange: (value: string) => void;
};

/** Lightweight "+998 XX XXX XX XX" mask. Works with iOS/Android numeric keyboards and paste. */
export const PhoneInput = forwardRef<HTMLInputElement, Props>(function PhoneInput(
  { value, onChange, onFocus, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      value={value}
      placeholder=" "
      maxLength={17}
      onFocus={(e) => {
        if (!value) onChange('+998 ');
        onFocus?.(e);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        // Allow deleting back to an empty prefix
        if (raw.replace(/\D/g, '').length <= 3 && raw.length < value.length) {
          onChange('+998 ');
          return;
        }
        onChange(formatUzPhone(raw));
      }}
      {...rest}
    />
  );
});
