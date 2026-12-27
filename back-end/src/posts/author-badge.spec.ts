import { authorBadge } from './author-badge.js';

describe('authorBadge', () => {
  const none = { hasInstructorProfile: false, teaches: false };
  it('tài khoản nghiệp vụ luôn là admin, kể cả khi có hồ sơ giảng viên', () => {
    expect(authorBadge({ role: 'admin', hasInstructorProfile: true, teaches: true })).toBe('admin');
    expect(authorBadge({ role: 'moderator', ...none })).toBe('admin');
  });
  it('đã duyệt hồ sơ → premium, chỉ có khoá → instructor', () => {
    expect(authorBadge({ role: 'student,instructor', hasInstructorProfile: true, teaches: true })).toBe('premium');
    expect(authorBadge({ role: 'student,instructor', hasInstructorProfile: false, teaches: true })).toBe('instructor');
  });
  it('học viên, hoặc tự bật vai trò giảng viên mà chưa có gì → không huy hiệu', () => {
    expect(authorBadge({ role: 'student', ...none })).toBeNull();
    expect(authorBadge({ role: 'student,instructor', ...none })).toBeNull();
  });
});
