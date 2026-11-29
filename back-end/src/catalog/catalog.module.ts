// back-end/src/catalog/catalog.module.ts
import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { SearchIndexService } from './search-index.js';

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, SearchIndexService],
  exports: [CatalogService, SearchIndexService],
})
export class CatalogModule {}
