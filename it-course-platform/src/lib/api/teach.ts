import type { RevenueTerms } from '@/types/revenue';
import { fetchJson } from './catalog';

export const getRevenueTerms = () => fetchJson<RevenueTerms>('/revenue/terms');
