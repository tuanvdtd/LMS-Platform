import { Module } from '@nestjs/common';
import { CatalogModule } from '../catalog/catalog.module.js';
import { TopicsController } from './topics.controller.js';

@Module({ imports: [CatalogModule], controllers: [TopicsController] })
export class TopicsModule {}
