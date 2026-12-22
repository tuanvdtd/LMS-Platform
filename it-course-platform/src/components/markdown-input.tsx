// src/components/markdown-input.tsx
'use client';

import { cloneElement, isValidElement } from 'react';
import dynamic from 'next/dynamic';
import type { ICommand } from '@uiw/react-md-editor';
import { useTheme } from 'next-themes';
import '@uiw/react-md-editor/markdown-editor.css';
import { Skeleton } from '@/components/ui/skeleton';
import { Markdown } from '@/components/markdown';

// Thư viện chỉ có nhãn tiếng Anh: thay tooltip + aria-label theo `name` của lệnh, phím tắt giữ nguyên.
const VI: Record<string, string> = {
  bold: 'In đậm (Ctrl+B)',
  italic: 'In nghiêng (Ctrl+I)',
  strikethrough: 'Gạch ngang chữ (Ctrl+Shift+X)',
  hr: 'Đường kẻ ngang (Ctrl+H)',
  title: 'Tiêu đề',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`heading${i}`, `Tiêu đề ${i} (Ctrl+${i})`])),
  link: 'Chèn liên kết (Ctrl+L)',
  quote: 'Trích dẫn (Ctrl+Q)',
  code: 'Code trong dòng (Ctrl+J)',
  codeBlock: 'Khối code (Ctrl+Shift+J)',
  comment: 'Ghi chú ẩn (Ctrl+/)',
  image: 'Chèn ảnh (Ctrl+K)',
  table: 'Chèn bảng',
  'unordered-list': 'Danh sách gạch đầu dòng (Ctrl+Shift+U)',
  'ordered-list': 'Danh sách đánh số (Ctrl+Shift+O)',
  'checked-list': 'Danh sách ô tích (Ctrl+Shift+C)',
  help: 'Hướng dẫn Markdown',
  edit: 'Soạn thảo (Ctrl+7)',
  live: 'Soạn và xem cùng lúc (Ctrl+8)',
  preview: 'Xem trước (Ctrl+9)',
  fullscreen: 'Toàn màn hình (Ctrl+0)',
};
const vi = (cmd: ICommand): ICommand => {
  const label = cmd.name && VI[cmd.name];
  const level = cmd.name?.match(/^heading(\d)$/)?.[1];
  const out = label ? { ...cmd, buttonProps: { ...cmd.buttonProps, 'aria-label': label, title: label } } : cmd;
  // Mục trong menu tiêu đề hiện chữ "Heading N" nằm sẵn trong icon.
  if (level && isValidElement(out.icon)) out.icon = cloneElement(out.icon, undefined, `Tiêu đề ${level}`);
  return Array.isArray(out.children) ? ({ ...out, children: out.children.map(vi) } as ICommand) : out;
};

// Các nút ít dùng khi viết đề, bỏ ở kiểu `compact`.
const RARE = new Set(['strikethrough', 'hr', 'comment', 'checked-list', 'help', 'fullscreen']);

// Đủ nút như mặc định của thư viện.
export const MarkdownEditor = dynamic(
  () =>
    import('@uiw/react-md-editor').then(({ default: MDEditor, commands: c }) => {
      const toolbar = c.getCommands().map(vi);
      const modes = c.getExtraCommands().map(vi);
      const common = toolbar.filter((cmd) => !RARE.has(cmd.name ?? ''));
      while (common.at(-1)?.keyCommand === 'divider') common.pop();
      const views = modes.filter((cmd) => cmd.keyCommand !== 'divider' && !RARE.has(cmd.name ?? ''));
      return function MarkdownEditor({ compact, ...props }: React.ComponentProps<typeof MDEditor> & { compact?: boolean }) {
        return <MDEditor commands={compact ? common : toolbar} extraCommands={compact ? views : modes} {...props} />;
      };
    }),
  { ssr: false, loading: () => <Skeleton className="h-60 w-full" /> },
);

// Toolbar gọn cho người dùng không nhớ cú pháp Markdown (Hỏi đáp). Không có nút ảnh / tiêu đề: Markdown userContent chặn cả hai.
const Editor = dynamic(
  () =>
    import('@uiw/react-md-editor').then(({ default: MDEditor, commands: c }) => {
      const toolbar = [c.bold, c.italic, c.code, c.codeBlock, c.link, c.divider, c.unorderedListCommand, c.orderedListCommand, c.quote].map(vi);
      const modes = [c.codeEdit, c.codePreview].map(vi);
      return function Editor(props: React.ComponentProps<typeof MDEditor>) {
        return <MDEditor commands={toolbar} extraCommands={modes} {...props} />;
      };
    }),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full" /> },
);

export function MarkdownInput({
  value,
  onChange,
  height = 160,
  ...textarea
}: {
  value: string;
  onChange: (value: string) => void;
  height?: number;
} & Pick<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'placeholder' | 'maxLength' | 'aria-label' | 'autoFocus'>) {
  const { resolvedTheme } = useTheme();
  return (
    <div className="quiz-md" data-color-mode={resolvedTheme === 'dark' ? 'dark' : 'light'}>
      <Editor
        value={value}
        onChange={(v) => onChange(v ?? '')}
        preview="edit"
        defaultTabEnable // Tab chuyển focus như ô nhập thường, không chèn khoảng trắng (không bẫy bàn phím)
        height={height}
        textareaProps={textarea}
        components={{ preview: (source) => <Markdown userContent>{source}</Markdown> }}
      />
    </div>
  );
}
