import { Module } from '@nestjs/common';
import { PostulacionesController } from './postulaciones.controller';
import { PostulacionesService } from './postulaciones.service';
import { PostulacionesRepository } from './postulaciones.repository';

@Module({
  controllers: [PostulacionesController],
  providers: [PostulacionesService, PostulacionesRepository],
})
export class PostulacionesModule {}
