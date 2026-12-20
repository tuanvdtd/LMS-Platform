'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowDown, TriangleAlert } from 'lucide-react';
import { BankFields, type BankFieldErrors, EMPTY_BANK, toAccountName } from '@/components/shared/bank-fields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getPayoutAccount, getVietQrBanks, savePayoutAccount } from '@/lib/api/revenue';
import { formatVnd, type BankAccount, type PayoutAccountState, type VietQrBank } from '@/types/revenue';
import { RetryEmpty } from '../../analytics/_components/analytics-shell';

const mask = (no: string) => `••••${no.slice(-4)}`;

function AccountLine({ label, account, banks }: { label: string; account: BankAccount; banks: VietQrBank[] | null }) {
  const bank = banks?.find((b) => b.bin === account.bankBin)?.shortName ?? account.bankBin;
  return (
    <div className="rounded-lg border bg-muted/50 px-3 py-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">
        {bank} · <span className="font-mono tabular-nums">{mask(account.bankAccountNo)}</span>
      </p>
      <p className="text-sm">{account.bankAccountName}</p>
    </div>
  );
}

// Thông tin nhận tiền. Lưu bằng nút, không autosave; không có nút xoá.
// pending: tiền kỳ đã chốt chưa chuyển, sẽ chuyển vào tài khoản đang lưu lúc Aolumi trả.
export function PayoutAccountCard({ pending }: { pending: number | null }) {
  const [state, setState] = useState<PayoutAccountState | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState<BankAccount>(EMPTY_BANK);
  const [errors, setErrors] = useState<BankFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [banks, setBanks] = useState<VietQrBank[] | null>(null);

  const saved = state?.account ?? EMPTY_BANK;
  const dirty = (Object.keys(EMPTY_BANK) as (keyof BankAccount)[]).some((k) => form[k] !== saved[k]);
  const nameMismatch =
    !!state?.identityName && !!form.bankAccountName.trim() && toAccountName(form.bankAccountName.trim()) !== toAccountName(state.identityName);

  // Chỉ setState trong callback (lint react-hooks/set-state-in-effect).
  const load = useCallback(() => {
    getPayoutAccount().then(
      (s) => {
        setState(s);
        setForm(s.account ?? EMPTY_BANK);
      },
      () => setLoadError(true),
    );
  }, []);
  useEffect(() => load(), [load]);
  useEffect(() => {
    getVietQrBanks().then(setBanks, () => undefined);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save() {
    setSaving(true);
    setErrors({});
    try {
      const s = await savePayoutAccount({ ...form, bankAccountName: form.bankAccountName.trim() });
      setState(s);
      setForm(s.account ?? EMPTY_BANK);
      setConfirming(false);
      toast.success('Đã lưu thông tin nhận tiền');
    } catch (e) {
      setConfirming(false);
      const list = axios.isAxiosError(e) && e.response?.status === 400 ? e.response.data?.errors : null;
      if (Array.isArray(list)) {
        setErrors(Object.fromEntries(list.map((x: { path: string[]; message: string }) => [x.path[0], x.message])));
      } else {
        toast.error('Không thể lưu, vui lòng thử lại');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div>
        <h2 className="font-bold">Thông tin nhận tiền</h2>
        <p className="text-sm text-muted-foreground">
          Doanh thu được chuyển khoản vào tài khoản này mỗi tháng. Cần có tài khoản này để đặt giá cho khoá học.
        </p>
      </div>

      {loadError ? (
        <RetryEmpty
          title="Không thể tải thông tin nhận tiền"
          onRetry={() => {
            setLoadError(false);
            load();
          }}
        />
      ) : !state ? (
        <Skeleton className="h-32 w-full" />
      ) : !state.verified ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-4 text-sm">
          <span>Bạn cần đăng ký giảng viên cao cấp trước khi cung cấp thông tin nhận tiền.</span>
          <Link href="/instructor/verification" className={buttonVariants({ size: 'sm' })}>
            Đăng ký ngay
          </Link>
        </div>
      ) : (
        <>
          <BankFields value={form} onChange={setForm} errors={errors} />
          {nameMismatch && (
            <Alert variant="warning">
              <TriangleAlert aria-hidden />
              <AlertDescription>
                Tên chủ tài khoản khác họ tên đã xác minh ({toAccountName(state.identityName!)}). Aolumi chuyển khoản theo tên bạn cung cấp, vui lòng kiểm tra kỹ trước khi lưu.
              </AlertDescription>
            </Alert>
          )}
          <Button onClick={() => (state.account ? setConfirming(true) : void save())} disabled={!dirty || saving}>
            {saving ? 'Đang lưu…' : 'Lưu thông tin nhận tiền'}
          </Button>
        </>
      )}

      {state?.account && (
        <AlertDialog open={confirming} onOpenChange={(o) => !saving && setConfirming(o)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Đổi tài khoản nhận tiền?</AlertDialogTitle>
              <AlertDialogDescription>
                {pending
                  ? `${formatVnd(pending)} đang chờ chuyển khoản sẽ được chuyển vào tài khoản mới.`
                  : 'Các lần chuyển khoản tiếp theo sẽ được thực hiện vào tài khoản mới.'}{' '}
                Bạn sẽ nhận được email xác nhận sau khi thay đổi.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex flex-col gap-1.5">
              <AccountLine label="Tài khoản cũ" account={state.account} banks={banks} />
              <ArrowDown className="size-4 self-center text-muted-foreground" aria-hidden />
              <AccountLine label="Tài khoản mới" account={{ ...form, bankAccountName: form.bankAccountName.trim() }} banks={banks} />
            </div>
            {nameMismatch && (
              <p className="flex items-start gap-2 text-sm text-warning">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                Tên chủ tài khoản mới khác họ tên đã xác minh.
              </p>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel variant="ghost" disabled={saving}>
                Huỷ
              </AlertDialogCancel>
              <Button onClick={() => void save()} isLoading={saving}>
                Đổi tài khoản
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </section>
  );
}
