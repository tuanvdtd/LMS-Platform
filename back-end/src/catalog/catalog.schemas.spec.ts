import { describe, expect, it } from 'vitest';
import { listCoursesQuery } from './catalog.schemas.js';

describe('listCoursesQuery', () => {
  it('level nhận một hoặc nhiều trình độ ngăn bằng dấu phẩy', () => {
    expect(listCoursesQuery.parse({ level: 'beginner' }).level).toEqual(['beginner']);
    expect(listCoursesQuery.parse({ level: 'beginner,advanced' }).level).toEqual(['beginner', 'advanced']);
    expect(listCoursesQuery.parse({}).level).toBeUndefined();
  });

  it('từ chối giá trị lạ', () => {
    expect(listCoursesQuery.safeParse({ level: 'beginner,expert' }).success).toBe(false);
    expect(listCoursesQuery.safeParse({ level: '' }).success).toBe(false);
    expect(listCoursesQuery.safeParse({ lang: 'fr' }).success).toBe(false);
  });
});
