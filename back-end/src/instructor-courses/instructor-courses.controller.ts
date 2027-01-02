import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { createCourseSchema, listCoursesQuery, mediaKeySchema, priceSchema, updateCourseSchema } from './instructor-courses.schemas.js';
import type { CreateCourseInput, ListCoursesQuery, MediaKeyInput, PriceInput, UpdateCourseInput } from './instructor-courses.schemas.js';
import { InstructorCoursesService } from './instructor-courses.service.js';

type User = AuthSession['user'];

@Roles('instructor')
@Controller('instructor/courses')
export class InstructorCoursesController {
  constructor(private readonly courses: InstructorCoursesService) {}

  @Post()
  create(@CurrentUser() user: User, @Body(new ZodValidationPipe(createCourseSchema)) body: CreateCourseInput) {
    return this.courses.create(user.id, body.title);
  }

  @Get()
  list(@CurrentUser() user: User, @Query(new ZodValidationPipe(listCoursesQuery)) q: ListCoursesQuery) {
    return this.courses.list(user.id, q);
  }

  // Ô chọn khoá (lọc Hỏi đáp, khoá liên quan của bài viết): đủ mọi khoá, không phân trang. Khai trước ':id'.
  @Get('options')
  options(@CurrentUser() user: User) {
    return this.courses.options(user.id);
  }

  @Get(':id')
  detail(@CurrentUser() user: User, @Param('id') id: string) {
    return this.courses.detail(id, user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateCourseSchema)) body: UpdateCourseInput,
  ) {
    return this.courses.update(id, user.id, body);
  }

  @Put(':id/price')
  setPrice(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(priceSchema)) body: PriceInput,
  ) {
    return this.courses.setPrice(id, user.id, body.priceAmount);
  }

  @Put(':id/thumbnail')
  setThumbnail(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(mediaKeySchema)) body: MediaKeyInput,
  ) {
    return this.courses.setThumbnail(id, user.id, body.key);
  }

  @Put(':id/promo-video')
  setPromoVideo(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(mediaKeySchema)) body: MediaKeyInput,
  ) {
    return this.courses.setPromoVideo(id, user.id, body.key);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.courses.remove(id, user.id);
  }

  @Delete(':id/promo-video')
  removePromoVideo(@CurrentUser() user: User, @Param('id') id: string) {
    return this.courses.removePromoVideo(id, user.id);
  }
}
