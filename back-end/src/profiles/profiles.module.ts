import { Module } from '@nestjs/common';
import { AssetsModule } from '../assets/assets.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { AvatarService } from './avatar.service.js';
import { ProfilesController } from './profiles.controller.js';
import { ProfilesService } from './profiles.service.js';

@Module({
  imports: [AssetsModule, AuthModule, CatalogModule],
  controllers: [ProfilesController],
  providers: [ProfilesService, AvatarService],
})
export class ProfilesModule {}
