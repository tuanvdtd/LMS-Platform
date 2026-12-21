'use client';

import { Turnstile } from '@marsidev/react-turnstile';
import { useState } from 'react';

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const VERIFY_AGAIN = 'Vui lòng xác minh lại rồi thử tiếp.';

export function useTurnstile() {
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  function reset() {
    setToken('');
    setFailed(false);
    setAttempt((n) => n + 1);
  }

  function fail() {
    setToken('');
    setFailed(true);
  }

  const widget = siteKey && (
    <div aria-live="polite">
      <Turnstile
        key={attempt}
        siteKey={siteKey}
        options={{ size: 'flexible', refreshExpired: 'auto' }}
        scriptOptions={{ onError: fail }}
        onSuccess={(value) => { setToken(value); setFailed(false); }}
        onExpire={() => setToken('')}
        onTimeout={reset}
        onError={fail}
      />
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          Không thể xác minh. <button type="button" className="underline" onClick={() => window.location.reload()}>Tải lại trang</button>
        </p>
      )}
    </div>
  );

  return {
    widget,
    ready: !siteKey || !!token,
    options: siteKey ? { headers: { 'x-captcha-response': token } } : undefined,
    reset: () => { if (siteKey) reset(); },
  };
}
