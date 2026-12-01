import { Module } from '@nestjs/common';
import { BrechasController } from './brechas.controller';
import { BrechasService } from './brechas.service';
import { BrechasRepository } from './brechas.repository';

@Module({
  controllers: [BrechasController],
  providers: [BrechasService, BrechasRepository],
})
export class BrechasModule {}
