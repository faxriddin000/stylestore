import React, { useEffect, useRef } from 'react';

export const OTP_LENGTH = 6;

interface OtpInputProps {
  value: string[];
  onChange: (digits: string[]) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
  ariaLabel?: string;
}

export const emptyOtp = (): string[] => Array(OTP_LENGTH).fill('');

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = true,
  ariaLabel = 'Verification code',
}) => {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  // Focus the first box on mount and whenever the parent clears the code
  const isEmpty = value.every((d) => d === '');
  useEffect(() => {
    if (autoFocus && isEmpty && !disabled) inputsRef.current[0]?.focus();
  }, [autoFocus, isEmpty, disabled]);

  const focusBox = (index: number) => {
    const el = inputsRef.current[Math.max(0, Math.min(OTP_LENGTH - 1, index))];
    el?.focus();
    el?.select();
  };

  // Write a run of digits starting at `start` (handles typing, paste and OS autofill)
  const fillFrom = (start: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return;

    // A full code is always placed from the first box, wherever the caret was
    const from = digits.length >= OTP_LENGTH ? 0 : start;
    const next = [...value];
    digits
      .slice(0, OTP_LENGTH - from)
      .split('')
      .forEach((d, i) => {
        next[from + i] = d;
      });

    onChange(next);

    const lastFilled = Math.min(from + digits.length, OTP_LENGTH) - 1;
    if (next.every((d) => d !== '')) {
      inputsRef.current[lastFilled]?.blur();
      onComplete?.(next.join(''));
    } else {
      focusBox(lastFilled + 1);
    }
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      const next = [...value];
      next[index] = '';
      onChange(next);
      return;
    }
    // Typing into a filled box yields 2 chars (old + new, in caret order); keep the new one.
    // Longer input is autofill or a multi-digit insert and is distributed across boxes.
    if (raw.length === 2 && value[index]) {
      fillFrom(index, raw[0] === value[index] ? raw[1] : raw[0]);
      return;
    }
    fillFrom(index, raw);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...value];
      if (next[index]) {
        next[index] = '';
        onChange(next);
      } else if (index > 0) {
        next[index - 1] = '';
        onChange(next);
        focusBox(index - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fillFrom(index, e.clipboardData.getData('text'));
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label={ariaLabel}>
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`${ariaLabel} ${index + 1}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.target.select()}
          className={`w-full min-w-0 aspect-[4/5] max-w-[3.5rem] bg-[#28301C] border text-center font-serif font-bold text-2xl sm:text-3xl text-[#D2CF9A] caret-[#9A7E3B] focus:outline-none focus:border-[#9A7E3B] focus:ring-1 focus:ring-[#9A7E3B] transition disabled:opacity-50 ${
            hasError ? 'border-red-400' : digit ? 'border-[#9A7E3B]/70' : 'border-[#9A7E3B]/30'
          }`}
        />
      ))}
    </div>
  );
};
