// src/components/messages/messages-empty.tsx — Trạng thái trống: chưa chọn cuộc / chưa có cuộc nào.
import { MessageSquareText } from 'lucide-react';
import { EmptyArt } from '@/components/shared/empty-art';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';

type Audience = 'student' | 'instructor';

const NONE_HINT: Record<Audience, string> = {
  student: 'Bấm “Nhắn tin” ở trang giảng viên để bắt đầu trao đổi về khoá học.',
  instructor: 'Khi học viên nhắn cho bạn, cuộc trò chuyện sẽ hiện ở đây. Bạn cũng có thể nhắn trước từ trang Học viên.',
};

function NoneEmpty({ audience }: { audience: Audience }) {
  return (
    <Empty className="border-0">
      <EmptyHeader>
        <EmptyMedia className="w-full">
          <EmptyArt scene="Mailbox" className="max-w-[240px]" />
        </EmptyMedia>
        <EmptyTitle className="text-base">Chưa có cuộc trò chuyện nào</EmptyTitle>
        <EmptyDescription>{NONE_HINT[audience]}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

// Khung chat bên phải: khi danh sách trống (MessagesLayout có [data-inbox-empty]) thì trạng thái trống nằm ở đây thay vì lời mời chọn người.
export function MessagesEmpty({ variant = 'select', audience = 'student' }: { variant?: 'select' | 'none'; audience?: Audience }) {
  if (variant === 'none') return <NoneEmpty audience={audience} />;
  return (
    <>
      <div className="contents group-has-[[data-inbox-empty]]/inbox:hidden">
        <Empty className="border-0">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-12 rounded-xl bg-primary-soft text-primary [&_svg:not([class*='size-'])]:size-6">
              <MessageSquareText />
            </EmptyMedia>
            <EmptyTitle className="text-base">Chọn một cuộc trò chuyện</EmptyTitle>
            <EmptyDescription>Chọn một người ở danh sách bên trái để xem và gửi tin nhắn.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
      <div className="hidden group-has-[[data-inbox-empty]]/inbox:contents">
        <NoneEmpty audience={audience} />
      </div>
    </>
  );
}
