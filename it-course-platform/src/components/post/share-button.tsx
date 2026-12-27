'use client';

import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

// Chép link bài. Trình duyệt chặn clipboard (http, iframe) → báo để người dùng tự chép từ thanh địa chỉ.
export function ShareButton({ slug }: { slug: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/blog/${slug}`);
      toast.success('Đã sao chép liên kết bài viết');
    } catch {
      toast.error('Không thể sao chép liên kết. Vui lòng mở bài viết và sao chép từ thanh địa chỉ.');
    }
  }

  return (
    <Button variant="ghost" size="icon" aria-label="Chia sẻ bài viết" title="Chia sẻ" onClick={() => void copy()}>
      <Share2 />
    </Button>
  );
}
