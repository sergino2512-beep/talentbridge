import { Module } from '@nestjs/common';
import { PostulacionesController } from '../controllers/postulaciones.controller';
import { PostulacionesService } from '../services/postulaciones.service';
import { PostulacionesRepository } from '../repositories/postulaciones.repository';

@Module({
  controllers: [PostulacionesController],
  providers: [PostulacionesService, PostulacionesRepository],
})
export class PostulacionesModule {}
