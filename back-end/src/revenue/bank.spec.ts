import { normalizeAccountName, transferCode, vietQrUrl } from './bank.js';

describe('normalizeAccountName', () => {
  it.each([
    ['Nguyễn Văn Đức', 'NGUYEN VAN DUC'],
    ['  trần   thị  hoà ', 'TRAN THI HOA'],
    ['đặng ĐÌNH', 'DANG DINH'],
  ])('%s → %s', (input, out) => {
    expect(normalizeAccountName(input)).toBe(out);
  });
});

describe('vietQrUrl', () => {
  it('điền sẵn số tiền, nội dung, tên chủ TK (encode)', () => {
    expect(
      vietQrUrl({
        bankBin: '970436',
        bankAccountNo: '0123456789',
        bankAccountName: 'NGUYEN VAN A',
        amount: 350_000,
        code: transferCode({ id: '01a2587c-e593-7fd3-a630-fe9cd50afa6d', period: '2026-09' }),
      }),
    ).toBe(
      'https://img.vietqr.io/image/970436-0123456789-compact2.png' +
        '?amount=350000&addInfo=AOLUMI+2609+D50AFA6D&accountName=NGUYEN+VAN+A',
    );
  });
});
