// Số tiền kỳ này sau khi trừ khoản bị hoàn của các kỳ đã chốt; null = chưa đủ ngưỡng (kể cả âm), dồn kỳ sau.
export function payoutNet(earned: number, clawback: number, min: number): number | null {
  const net = earned - clawback;
  return net >= min ? net : null;
}
