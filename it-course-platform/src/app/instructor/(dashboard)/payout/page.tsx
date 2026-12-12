import type { Metadata } from 'next';
import PayoutView from './_components/payout-view';

export const metadata: Metadata = { title: 'Tài khoản nhận tiền | Aolumi' };

export default function InstructorPayoutPage() {
  return <PayoutView />;
}
