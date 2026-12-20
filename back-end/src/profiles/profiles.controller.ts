import { Body, Controller, Get, Header, Param, Patch, Post, Put } from '@nestjs/common';
import { avatarUploadSchema, type AvatarUploadInput } from '../assets/assets.schemas.js';
import { AssetsService } from '../assets/assets.service.js';
import type { AuthSession } from '../auth/auth.js';
import { CurrentUser, Public, StaffAllowed } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/zod.pipe.js';
import { mediaKeySchema, type MediaKeyInput } from '../instructor-courses/instructor-courses.schemas.js';
import { AvatarService } from './avatar.service.js';
import { updateProfileSchema, type UpdateProfileInput } from './profiles.schemas.js';
import { ProfilesService } from './profiles.service.js';

type User = AuthSession['user'];

@Controller()
export class ProfilesController {
  constructor(
    private readonly profiles: ProfilesService,
    private readonly avatars: AvatarService,
    private readonly assets: AssetsService,
  ) {}

  // Trang cá nhân công khai của mọi người dùng (thay /instructors/:id).
  @Public()
  @Get('users/:id')
  @Header('Cache-Control', 'public, max-age=60')
  get(@Param('id') id: string) {
    return this.profiles.publicProfile(id);
  }

  @Get('me/profile')
  mine(@CurrentUser() user: User) {
    return this.profiles.mine(user.id);
  }

  @Patch('me/profile')
  update(@CurrentUser() user: User, @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileInput) {
    return this.profiles.update(user.id, body);
  }

  @Post('me/avatar/uploads')
  @StaffAllowed()
  async avatarUpload(@CurrentUser() user: User, @Body(new ZodValidationPipe(avatarUploadSchema)) body: AvatarUploadInput) {
    await this.avatars.assertNotUnderReview(user.id);
    return this.assets.createUpload(user.id, { ...body, kind: 'avatar' });
  }

  @Put('me/avatar')
  @StaffAllowed()
  saveAvatar(@CurrentUser() user: User, @Body(new ZodValidationPipe(mediaKeySchema)) body: MediaKeyInput) {
    return this.avatars.save(user.id, body.key);
  }
}
