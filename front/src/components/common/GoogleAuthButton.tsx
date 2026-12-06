import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface GoogleAuthButtonProps {
  onSuccess?: () => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.48-3.48C18.12 1.39 15.32.25 12 .25 7.31.25 3.25 2.94 1.28 6.86l4.05 3.14C6.29 7.11 8.92 5.04 12 5.04z"
    />
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.72z"
    />
    <path
      fill="#FBBC05"
      d="M5.33 14.01a6.94 6.94 0 0 1 0-4.01L1.28 6.86a11.75 11.75 0 0 0 0 10.28l4.05-3.13z"
    />
    <path
      fill="#34A853"
      d="M12 23.75c3.24 0 5.95-1.08 7.93-2.91l-3.73-2.9c-1.08.72-2.45 1.16-4.2 1.16-3.08 0-5.71-2.07-6.67-4.88l-4.05 3.14C3.25 21.06 7.31 23.75 12 23.75z"
    />
  </svg>
);

const ConfiguredGoogleButton: React.FC<GoogleAuthButtonProps & { label: string }> = ({
  onSuccess,
  onError,
  disabled,
  label,
}) => {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      const res = await loginWithGoogle({ access_token: tokenResponse.access_token });
      setLoading(false);

      if (res.success) {
        onSuccess?.();
      } else {
        onError?.(res.message || 'Google authentication failed');
      }
    },
    onError: () => {
      setLoading(false);
      onError?.('Google authentication was cancelled or failed');
    },
  });

  return (
    <button
      type="button"
      onClick={() => handleGoogleLogin()}
      disabled={disabled || loading}
      className="w-full py-3.5 px-4 bg-[#28301C] text-[#D2CF9A] border border-[#9A7E3B]/60 hover:border-[#9A7E3B] hover:bg-[#28301C]/80 text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-3 transition-all duration-300 disabled:opacity-50 font-nav shadow-md"
    >
      <GoogleIcon />
      <span>{loading ? '...' : label}</span>
    </button>
  );
};

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  onSuccess,
  onError,
  disabled,
}) => {
  const { language } = useLanguage();
  const [showNotConfigured, setShowNotConfigured] = useState(false);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const label =
    language === 'uz'
      ? 'Google orqali kirish'
      : language === 'ru'
      ? 'Войти через Google'
      : 'Continue with Google';

  const fallbackNotice =
    language === 'uz'
      ? "Google OAuth hali sozlanmagan (.env faylida VITE_GOOGLE_CLIENT_ID ni kiriting)."
      : language === 'ru'
      ? 'Google OAuth ещё не настроен (укажите VITE_GOOGLE_CLIENT_ID в .env).'
      : 'Google OAuth is not configured yet (add VITE_GOOGLE_CLIENT_ID in .env).';

  if (googleClientId) {
    return (
      <ConfiguredGoogleButton
        onSuccess={onSuccess}
        onError={onError}
        disabled={disabled}
        label={label}
      />
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowNotConfigured(true)}
        disabled={disabled}
        className="w-full py-3.5 px-4 bg-[#28301C] text-[#D2CF9A]/85 border border-[#9A7E3B]/40 hover:border-[#9A7E3B]/70 text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-3 transition-all duration-300 font-nav shadow-md"
      >
        <GoogleIcon />
        <span>{label}</span>
      </button>
      {showNotConfigured && (
        <p className="text-[11px] text-[#E6D395] bg-[#28301C] border border-[#9A7E3B]/40 px-3 py-2 text-center">
          {fallbackNotice}
        </p>
      )}
    </div>
  );
};
