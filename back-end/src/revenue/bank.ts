// Tên chủ TK như in trên app ngân hàng: bỏ dấu, IN HOA, gộp khoảng trắng.
export function normalizeAccountName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

type QrInput = { bankBin: string; bankAccountNo: string; bankAccountName: string; amount: number; code: string };

// Nội dung chuyển khoản riêng cho từng khoản để dò sao kê. VietQR giới hạn 25 ký tự, không dấu.
export const transferCode = (p: { id: string; period: string }) =>
  `AOLUMI ${p.period.slice(2).replace('-', '')} ${p.id.slice(-8).toUpperCase()}`;

// Ảnh QR VietQR công khai: admin quét bằng app ngân hàng, mọi trường đã điền sẵn.
export function vietQrUrl(p: QrInput): string {
  const qs = new URLSearchParams({
    amount: String(p.amount),
    addInfo: p.code,
    accountName: p.bankAccountName,
  });
  return `https://img.vietqr.io/image/${p.bankBin}-${p.bankAccountNo}-compact2.png?${qs}`;
}
