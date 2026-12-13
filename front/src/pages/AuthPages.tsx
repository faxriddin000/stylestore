import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, SendOtpResult } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { OtpInput, emptyOtp, OTP_LENGTH } from '../components/common/OtpInput';
import { GoogleAuthButton } from '../components/common/GoogleAuthButton';
import { ShieldCheck, ArrowRight, ArrowLeft, Loader2, RotateCw } from 'lucide-react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DEFAULT_RESEND_SECONDS = 60;

const inputClass =
  'w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-sm text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]';
const primaryBtnClass =
  'w-full py-4 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 hover:bg-[#AB8C42] border border-[#9A7E3B] transition disabled:opacity-40 disabled:cursor-not-allowed font-nav shadow-lg';
const labelClass =
  'text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1.5 font-medium font-nav';

export const LoginPage: React.FC = () => {
  const { sendOtp, verifyOtp } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(emptyOtp);
  const [fullName, setFullName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  const from = (location.state as any)?.from?.pathname || '/';
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const withCount = (key: string, n: number) => t(key).replace('{n}', String(n));

  // Tick against a target timestamp so the countdown stays accurate if the tab sleeps
  useEffect(() => {
    if (resendAt <= Date.now()) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= resendAt) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [resendAt]);

  const startCooldown = (seconds: number) => {
    setNow(Date.now());
    setResendAt(Date.now() + seconds * 1000);
  };

  const sendErrorMessage = (res: SendOtpResult) => {
    switch (res.status) {
      case 400:
        return t('otp_err_invalid_email');
      case 401:
        return t('otp_err_deactivated');
      case 403:
        return t('otp_err_staff');
      case 429:
        return withCount('otp_err_cooldown', res.retryAfter || DEFAULT_RESEND_SECONDS);
      case 503:
        return t('otp_err_unavailable');
      default:
        return t('otp_err_send_failed');
    }
  };

  const requestCode = async (isResend: boolean) => {
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalized)) {
      setError(t('otp_err_invalid_email'));
      return;
    }

    setError(null);
    setInfo(null);
    setSending(true);
    const res = await sendOtp(normalized);
    setSending(false);

    if (res.success) {
      setEmail(normalized);
      setIsNewUser(Boolean(res.isNewUser));
      setDigits(emptyOtp());
      setStep('code');
      startCooldown(res.resendIn || DEFAULT_RESEND_SECONDS);
      if (isResend) setInfo(t('otp_code_resent'));
      return;
    }

    if (res.status === 429 && res.retryAfter) startCooldown(res.retryAfter);
    setError(sendErrorMessage(res));
  };

  const submitCode = async (code: string) => {
    if (code.length !== OTP_LENGTH) {
      setError(t('otp_err_incomplete'));
      return;
    }
    if (isNewUser && fullName.trim().length < 2) {
      setError(t('otp_err_name'));
      return;
    }

    setError(null);
    setInfo(null);
    setVerifying(true);
    const res = await verifyOtp({
      email,
      code,
      fullName: isNewUser ? fullName.trim() : undefined,
    });
    setVerifying(false);

    if (res.success) {
      navigate(from, { replace: true });
      return;
    }

    setDigits(emptyOtp());
    if (res.locked) {
      setError(t('otp_err_locked'));
    } else if (typeof res.attemptsLeft === 'number') {
      setError(withCount('otp_err_incorrect', res.attemptsLeft));
    } else if (res.status === 400) {
      setError(t('otp_err_expired'));
    } else if (res.status === 401) {
      setError(t('otp_err_deactivated'));
    } else if (res.status === 403) {
      setError(t('otp_err_staff'));
    } else {
      setError(t('otp_err_generic'));
    }
  };

  // Auto-submit once all digits are in, unless a new customer still has to enter a name
  const handleComplete = (code: string) => {
    if (!isNewUser || fullName.trim().length >= 2) submitCode(code);
  };

  const changeEmail = () => {
    setStep('email');
    setDigits(emptyOtp());
    setFullName('');
    setError(null);
    setInfo(null);
  };

  return (
    <div className="bg-[#D2CF9A] min-h-[75vh] flex items-center justify-center px-3 sm:px-4 py-10 sm:py-16">
      <div className="w-full max-w-md bg-[#323D25] border border-[#28301C] p-6 sm:p-10 shadow-2xl space-y-6 sm:space-y-8 animate-in fade-in text-[#D2CF9A]">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7E3B] font-bold font-nav">
            {t('otp_portal_tag')}
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#D2CF9A]">{t('otp_title')}</h1>
          {step === 'email' ? (
            <p className="text-xs text-[#D2CF9A]/80 font-light">{t('otp_subtitle_email')}</p>
          ) : (
            <p className="text-xs text-[#D2CF9A]/80 font-light">
              {t('otp_code_sent_to')}{' '}
              <span className="font-semibold text-[#9A7E3B] break-all">{email}</span>
            </p>
          )}
        </div>

        {error && (
          <div role="alert" className="p-3.5 bg-[#28301C] border border-red-400 text-red-200 text-xs">
            {error}
          </div>
        )}
        {info && !error && (
          <div role="status" className="p-3.5 bg-[#28301C] border border-[#9A7E3B] text-[#D2CF9A] text-xs">
            {info}
          </div>
        )}

        {step === 'email' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              requestCode(false);
            }}
            className="space-y-5"
          >
            <div>
              <label htmlFor="otp-email" className={labelClass}>
                {t('otp_email_label')}
              </label>
              <input
                id="otp-email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <button type="submit" disabled={sending} className={primaryBtnClass}>
              {sending ? <Loader2 size={14} className="animate-spin" /> : null}
              <span>{sending ? t('otp_sending') : t('otp_send_code')}</span>
              {!sending ? <ArrowRight size={14} /> : null}
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#28301C]" />
              <span className="flex-shrink mx-3 text-[10px] uppercase tracking-widest text-[#9A7E3B] font-nav font-semibold">
                OR
              </span>
              <div className="flex-grow border-t border-[#28301C]" />
            </div>

            <GoogleAuthButton
              disabled={sending}
              onSuccess={() => navigate(from, { replace: true })}
              onError={(msg) => setError(msg)}
            />
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCode(digits.join(''));
            }}
            className="space-y-6"
          >
            <div>
              <span className={labelClass}>{t('otp_code_label')}</span>
              <OtpInput
                value={digits}
                onChange={(next) => {
                  setDigits(next);
                  if (error) setError(null);
                }}
                onComplete={handleComplete}
                disabled={verifying}
                hasError={Boolean(error)}
                autoFocus={!isNewUser}
                ariaLabel={t('otp_code_label')}
              />
              <p className="mt-2 text-[11px] text-[#D2CF9A]/70">{t('otp_expires_note')}</p>
            </div>

            {isNewUser && (
              <div className="space-y-2">
                <p className="text-xs text-[#9A7E3B]">{t('otp_new_user_note')}</p>
                <label htmlFor="otp-fullname" className={labelClass}>
                  {t('otp_fullname_label')}
                </label>
                <input
                  id="otp-fullname"
                  type="text"
                  required
                  autoFocus
                  autoComplete="name"
                  maxLength={100}
                  placeholder={t('otp_fullname_placeholder')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <button type="submit" disabled={verifying} className={primaryBtnClass}>
              {verifying ? <Loader2 size={14} className="animate-spin" /> : null}
              <span>{verifying ? t('otp_verifying') : t('otp_verify')}</span>
              {!verifying ? <ArrowRight size={14} /> : null}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={changeEmail}
                disabled={verifying}
                className="flex items-center space-x-1.5 text-[#9A7E3B] hover:text-[#D2CF9A] transition disabled:opacity-40"
              >
                <ArrowLeft size={13} />
                <span>{t('otp_change_email')}</span>
              </button>

              {secondsLeft > 0 ? (
                <span className="text-[#D2CF9A]/70 tabular-nums" aria-live="polite">
                  {withCount('otp_resend_in', secondsLeft)}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => requestCode(true)}
                  disabled={sending || verifying}
                  className="flex items-center space-x-1.5 font-semibold text-[#9A7E3B] hover:text-[#D2CF9A] underline transition disabled:opacity-40"
                >
                  {sending ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <RotateCw size={13} />
                  )}
                  <span>{t('otp_resend')}</span>
                </button>
              )}
            </div>
          </form>
        )}

        <div className="pt-4 border-t border-[#28301C] flex items-center justify-center space-x-1.5 text-[10px] text-[#9A7E3B]">
          <ShieldCheck size={13} className="text-[#9A7E3B]" />
          <span>{t('otp_secure_note')}</span>
        </div>
      </div>
    </div>
  );
};

// Registration is handled by the same OTP flow: new emails are asked for a name after the code is sent.
export const RegisterPage: React.FC = () => {
  const location = useLocation();
  return <Navigate to="/login" replace state={location.state} />;
};
