'use client';

import { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Btn } from '@/components/shared/product-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { withRedirect } from '@/lib/safe-redirect';
import { AuthShell } from '../../_components/auth-shell';
import { SocialButtons } from '../../_components/social-buttons';
import { CheckEmailScreen } from '../../_components/check-email-screen';
import { Banner, Field, PasswordToggle } from '../../_components/form-parts';
import { fallbackError, NETWORK, onboardingUrl, resendVerification } from '../../_components/auth-messages';
import { useTurnstile, VERIFY_AGAIN } from '../../_components/use-turnstile';
import { registerSchema, type RegisterInput, type RegisterValues } from './register-form.schema';

const VERIFY_STEPS = ['Tạo tài khoản', 'Mở liên kết xác minh trong email (hiệu lực 24 giờ)', 'Đăng nhập và bắt đầu học'];

// Lỗi 400 của Better Auth lọt qua zod → gắn vào đúng ô
const FIELD_ERRORS: Record<string, { field: 'email' | 'password'; message: string }> = {
  INVALID_EMAIL: { field: 'email', message: 'Email không hợp lệ' },
  INVALID_PASSWORD: { field: 'password', message: 'Mật khẩu không hợp lệ' },
  PASSWORD_TOO_SHORT: { field: 'password', message: 'Mật khẩu cần ít nhất 8 ký tự' },
  PASSWORD_TOO_LONG: { field: 'password', message: 'Mật khẩu tối đa 128 ký tự' },
};

export function RegisterForm({ redirect }: { redirect?: string }) {
  const challenge = useTurnstile();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);
  // cacheComponents giữ trang bằng <Activity> khi rời đi → quay lại vẫn thấy "Kiểm tra email".
  // Cleanup chạy lúc trang bị ẩn (docs preserving-ui-state).
  useLayoutEffect(() => () => {
    setSentTo(null);
    setBanner(null);
  }, []);
  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput, unknown, RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  });

  async function onSubmit(values: RegisterValues) {
    if (!challenge.ready) return;
    setBanner(null);
    try {
      // Email đã tồn tại cũng trả 200 (requireEmailVerification → chống dò tài khoản)
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        callbackURL: onboardingUrl(redirect),
      }, challenge.options);
      if (!error) {
        setSentTo(values.email);
        return;
      }
      const fieldError = error.code ? FIELD_ERRORS[error.code] : undefined;
      if (fieldError) setError(fieldError.field, { message: fieldError.message });
      else setBanner(error.code === 'VERIFICATION_FAILED' ? VERIFY_AGAIN : fallbackError(error.status));
    } catch {
      setBanner(NETWORK);
    } finally {
      challenge.reset();
    }
  }

  if (sentTo) {
    return (
      <CheckEmailScreen
        title="Kiểm tra email"
        steps={VERIFY_STEPS}
        onResend={() => resendVerification(sentTo, redirect)}
        footer={
          <Button
            variant="link"
            onClick={() => {
              // useForm vẫn giữ name/email khi form unmount (shouldUnregister mặc định false)
              resetField('password');
              resetField('confirmPassword');
              setSentTo(null);
            }}
          >
            Dùng email khác
          </Button>
        }
      >
        <p className="text-sm" style={{ color: 'var(--foreground)' }}>
          Chúng tôi đã gửi liên kết xác minh tới <strong>{sentTo}</strong>.
        </p>
        <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          Nếu email này đã có tài khoản, hãy{' '}
          <Link href={withRedirect('/login', redirect)} className="text-primary font-semibold hover:underline">đăng nhập</Link>.
        </p>
      </CheckEmailScreen>
    );
  }

  const describedBy = (field: keyof RegisterInput) => (errors[field] ? `${field}-error` : undefined);

  return (
    <AuthShell title="Tạo tài khoản" progress>
      <SocialButtons redirect={redirect} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="name" label="Họ tên" error={errors.name?.message}>
          <Input id="name" autoComplete="name" placeholder="Nguyễn Văn A" aria-invalid={!!errors.name} aria-describedby={describedBy('name')} {...register('name')} />
        </Field>

        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="ten@email.com" aria-invalid={!!errors.email} aria-describedby={describedBy('email')} {...register('email')} />
        </Field>

        <Field id="password" label="Mật khẩu" error={errors.password?.message}>
          <div className="relative">
            <Input
              id="password"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Ít nhất 8 ký tự"
              className="pr-10"
              aria-invalid={!!errors.password}
              aria-describedby={describedBy('password')}
              {...register('password')}
            />
            <PasswordToggle shown={showPw} onToggle={() => setShowPw((p) => !p)} />
          </div>
        </Field>

        <Field id="confirmPassword" label="Nhập lại mật khẩu" error={errors.confirmPassword?.message}>
          <Input
            id="confirmPassword"
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={describedBy('confirmPassword')}
            {...register('confirmPassword')}
          />
        </Field>

        <div>
          <label className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-[var(--primary)]"
              aria-invalid={!!errors.acceptTerms}
              aria-describedby={describedBy('acceptTerms')}
              {...register('acceptTerms')}
            />
            {/* Mở tab mới để không mất dữ liệu đang nhập trong form */}
            <span>
              Tôi đồng ý với{' '}
              <Link href="/terms" target="_blank" className="font-semibold text-primary hover:underline">Điều khoản sử dụng</Link>
              {' '}và{' '}
              <Link href="/privacy" target="_blank" className="font-semibold text-primary hover:underline">Chính sách bảo mật</Link>
              {' '}của Aolumi
            </span>
          </label>
          {errors.acceptTerms && <p id="acceptTerms-error" className="mt-1 text-xs text-destructive">{errors.acceptTerms.message}</p>}
        </div>

        {banner && <Banner>{banner}</Banner>}

        {challenge.widget}
        <Btn variant="primary" size="lg" type="submit" disabled={!challenge.ready} isLoading={isSubmitting} className="w-full">
          Tạo tài khoản
        </Btn>
      </form>

      <p className="text-center text-sm mt-6" style={{ color: 'var(--muted-foreground)' }}>
        Đã có tài khoản?{' '}
        <Link href={withRedirect('/login', redirect)} className="text-primary font-semibold hover:underline">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}
