import { isIP } from 'node:net';
import { HttpException } from '@nestjs/common';
import type { Request, RequestHandler } from 'express';

export const tooManyRequests = () =>
  new HttpException({ statusCode: 429, code: 'RATE_LIMITED', message: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút' }, 429);

// 409 có mã riêng để giao diện chọn câu báo.
export const conflict = (code: string, message: string) => new HttpException({ statusCode: 409, code, message }, 409);

// 403 có mã riêng để giao diện chọn câu báo.
export const forbidden = (code: string, message: string) => new HttpException({ statusCode: 403, code, message }, 403);

// Chỉ bật trong compose khi cổng 4000 bị giới hạn ở loopback và cả hai
// đường vào (cloudflared, Caddy) đều xác thực nguồn Cloudflare.
export function normalizeClientIp(behindCloudflare: boolean): RequestHandler {
  return (req, _res, next) => {
    const cf = req.headers['cf-connecting-ip'];
    const ip = behindCloudflare && typeof cf === 'string' && isIP(cf)
      ? cf
      : req.socket.remoteAddress;
    // Ghi đè cả khi client tự gửi header này. Better Auth chỉ đọc giá trị đã chuẩn hoá.
    delete req.headers['x-real-ip'];
    if (ip) req.headers['x-real-ip'] = ip;
    next();
  };
}

export function clientIp(req: Request): string {
  return req.get('x-real-ip') || req.ip || 'unknown';
}
