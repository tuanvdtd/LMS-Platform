import { formatDistanceToNowStrict } from 'date-fns';
import { vi } from 'date-fns/locale';
import { fmtDateTime } from './date.ts';

export function timeAgo(iso: string) {
  if (Math.abs(Date.now() - new Date(iso).getTime()) < 60_000) return 'Vừa xong';
  return formatDistanceToNowStrict(iso, { addSuffix: true, locale: vi, roundingMethod: 'floor' });
}

export const fullTime = (iso: string) => fmtDateTime(iso);
