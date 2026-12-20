import { Injectable } from '@nestjs/common';
import { PrismaService } from '../infra/prisma.service.js';

// id để FE gửi PATCH categoryId/topics. Chỉ thêm trường.
export type TopicLink = { id: string; slug: string; name: string; courseCount: number };
export type SubcategoryNode = { id: string; slug: string; name: string; courseCount: number; topics: TopicLink[] };
export type CategoryNode = { id: string; slug: string; name: string; courseCount: number; children: SubcategoryNode[] };

const PUBLISHED = { status: 'published' } as const;

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // Một query: cấp 1 → cấp 2 → topic phổ biến đang có khoá bán, cả ba sắp theo position.
  async tree(): Promise<CategoryNode[]> {
    const roots = await this.prisma.category.findMany({
      where: { parentId: null },
      orderBy: { position: 'asc' },
      select: {
        id: true,
        slug: true,
        name: true,
        _count: { select: { courses: { where: PUBLISHED } } },
        children: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            slug: true,
            name: true,
            _count: { select: { courses: { where: PUBLISHED } } },
            popularTopics: {
              where: { topic: { courses: { some: { course: PUBLISHED } } } },
              orderBy: { position: 'asc' },
              select: {
                topic: {
                  select: { id: true, slug: true, name: true, _count: { select: { courses: { where: { course: PUBLISHED } } } } },
                },
              },
            },
          },
        },
      },
    });
    return roots.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      courseCount: r._count.courses + r.children.reduce((n, c) => n + c._count.courses, 0),
      children: r.children.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        courseCount: c._count.courses,
        topics: c.popularTopics.map(({ topic: { _count, ...t } }) => ({ ...t, courseCount: _count.courses })),
      })),
    }));
  }
}
