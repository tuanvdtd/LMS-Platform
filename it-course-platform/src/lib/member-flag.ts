// Đánh dấu "đã đăng nhập" ở localStorage để khung học viên có mặt ngay lần vẽ đầu.
// Trang render tĩnh không biết ai đang xem và phiên chỉ tải xong sau hydrate; không có dấu này thì khung nhảy từ header ngang sang thanh dọc.
const KEY = 'aolumi-member';

export const MEMBER_FLAG_SCRIPT = `try{if(localStorage.getItem('${KEY}'))document.documentElement.setAttribute('data-member','')}catch(e){}`;

export function setMemberFlag(member: boolean) {
  document.documentElement.toggleAttribute('data-member', member);
  try {
    if (member) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch { /* storage bị chặn: khung chỉ hiện muộn hơn một nhịp */ }
}
