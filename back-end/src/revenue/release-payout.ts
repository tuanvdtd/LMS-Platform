import type { Prisma } from '@prisma/client';

type Item = { id: string; payoutId: string | null; instructorEarnAmount: number };

// Khoá bị hoàn khi khoản chi trả của nó chưa chuyển: rút khỏi khoản đó ngay. Trả về true nếu đã rút;
// false = chưa vào kỳ, hoặc đã trả rồi (sẽ khấu trừ ở lần chốt sau).
export async function releaseFromPendingPayout(tx: Prisma.TransactionClient, item: Item): Promise<boolean> {
  if (!item.payoutId) return false;
  const [payout] = await tx.$queryRaw<{ status: string; amount: number }[]>`
    SELECT status::text AS status, amount FROM payouts WHERE id = ${item.payoutId}::uuid FOR UPDATE`;
  if (payout?.status !== 'pending') return false;
  await tx.orderItem.update({ where: { id: item.id }, data: { payoutId: null } });
  const left = payout.amount - item.instructorEarnAmount;
  if (left > 0) {
    await tx.payout.update({ where: { id: item.payoutId }, data: { amount: left } });
    return true;
  }
  // Không còn gì để trả: trả các khoá và khoản khấu trừ còn lại về lần chốt sau.
  await tx.orderItem.updateMany({ where: { payoutId: item.payoutId }, data: { payoutId: null } });
  await tx.orderItem.updateMany({ where: { clawbackPayoutId: item.payoutId }, data: { clawbackPayoutId: null } });
  await tx.payout.delete({ where: { id: item.payoutId } });
  return true;
}
