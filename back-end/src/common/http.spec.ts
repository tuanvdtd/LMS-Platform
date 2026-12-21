import type { Request, Response } from 'express';
import { clientIp, normalizeClientIp } from './http.js';

describe('client IP', () => {
  it.each([
    [false, '203.0.113.7', '127.0.0.1'],
    [true, '203.0.113.7', '203.0.113.7'],
    [true, '2001:db8::7', '2001:db8::7'],
    [true, '203.0.113.7, 127.0.0.1', '127.0.0.1'],
    [true, undefined, '127.0.0.1'],
  ] as const)('trusted=%s, CF=%s', (trusted, cf, expected) => {
    const headers: Record<string, string | undefined> = {
      'cf-connecting-ip': cf,
      'x-real-ip': '192.0.2.2',
      'x-forwarded-for': '192.0.2.3',
    };
    const req = {
      socket: { remoteAddress: '127.0.0.1' },
      headers,
      get: (name: string) => headers[name],
    } as unknown as Request;
    normalizeClientIp(trusted)(req, {} as Response, () => {});
    expect(clientIp(req)).toBe(expected);
    expect(headers['x-real-ip']).toBe(expected);
  });
});
