import { Module } from '@nestjs/common';
import { ReputacionController } from './reputacion.controller';
import { ReputacionService } from './reputacion.service';
import { ReputacionRepository } from './reputacion.repository';

@Module({
  controllers: [ReputacionController],
  providers: [ReputacionService, ReputacionRepository],
})
export class ReputacionModule {}
