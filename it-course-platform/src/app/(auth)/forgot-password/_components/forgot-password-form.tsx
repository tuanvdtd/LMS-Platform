'use client';

import { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Btn } from '@/components/shared/product-ui';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '../../_components/auth-shell';
import { fallbackError, NETWORK } from '../../_components/auth-messages';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
  type ForgotPasswordValues,
} from '../../_components/auth-fields.schema';
import { CheckEmailScreen } from '../../_components/check-email-screen';
import { AuthSteps, Banner, Field } from '../../_components/form-parts';
import { useTurnstile, VERIFY_AGAIN } from '../../_components/use-turnstile';

const RESET_STEPS = ['Nhập email đã đăng ký', 'Mở liên kết trong email (hiệu lực 1 giờ)', 'Đặt mật khẩu mới và đăng nhập lại'];

// Email không tồn tại cũng trả 200 → không lộ tài khoản
async function requestReset(email: string, challenge: ReturnType<typeof useTurnstile>): Promise<string | null> {
  if (!challenge.ready) return VERIFY_AGAIN;
  try {
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    }, challenge.options);
    if (error?.code === 'VERIFICATION_FAILED') return VERIFY_AGAIN;
    return error ? fallbackError(error.status) : null;
  } catch {
    return NETWORK;
  } finally {
    challenge.reset();
  }
}

export function ForgotPasswordForm() {
  const challenge = useTurnstile();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  // cacheComponents giữ trang bằng <Activity> khi rời đi → quay lại vẫn thấy "Kiểm tra email".
  // Cleanup chạy lúc trang bị ẩn (docs preserving-ui-state).
  useLayoutEffect(() => () => {
    setSentTo(null);
    setBanner(null);
  }, []);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput, unknown, ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });

  async function onSubmit({ email }: ForgotPasswordValues) {
    setBanner(null);
    const error = await requestReset(email, challenge);
    if (error) setBanner(error);
    else setSentTo(email);
  }

  if (sentTo) {
    return (
      <CheckEmailScreen
        title="Kiểm tra email"
        steps={RESET_STEPS}
        onResend={() => requestReset(sentTo, challenge)}
        resendDisabled={!challenge.ready}
        footer={<Link href="/login" className="block text-sm text-primary hover:underline">Quay lại đăng nhập</Link>}
      >
        <p className="text-sm" style={{ color: 'var(--foreground)' }}>
          Nếu <strong>{sentTo}</strong> có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu.
        </p>
        <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          Không thấy email? Hãy xem cả mục Spam/Quảng cáo trước khi gửi lại.
        </p>
        {challenge.widget}
      </CheckEmailScreen>
    );
  }

  return (
    <AuthShell title="Quên mật khẩu">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
        </p>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="ten@email.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
        </Field>
        {banner && <Banner>{banner}</Banner>}
        {challenge.widget}
        <Btn variant="primary" size="lg" type="submit" disabled={!challenge.ready} isLoading={isSubmitting} className="w-full">
          Gửi liên kết đặt lại
        </Btn>
      </form>
      <AuthSteps steps={RESET_STEPS} />
      <p className="text-center text-sm mt-6" style={{ color: 'var(--muted-foreground)' }}>
        Đã nhớ mật khẩu?{' '}
        <Link href="/login" className="text-primary font-semibold hover:underline">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}
