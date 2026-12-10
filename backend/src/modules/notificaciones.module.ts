import { Module } from '@nestjs/common';
import { NotificacionesController } from '../controllers/notificaciones.controller';
import { NotificacionesService } from '../services/notificaciones.service';
import { NotificacionesRepository } from '../repositories/notificaciones.repository';

@Module({
  controllers: [NotificacionesController],
  providers: [NotificacionesService, NotificacionesRepository],
})
export class NotificacionesModule {}
