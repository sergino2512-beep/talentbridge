import { Controller, Get, Param, ParseBoolPipe, ParseUUIDPipe, Patch, Query, DefaultValuePipe } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UsuarioActual, UsuarioSesion } from '../common/sesion';
import { NotificacionesService } from '../services/notificaciones.service';

@ApiTags('Notificaciones')
@ApiBearerAuth()
@Controller('notificaciones')
export class NotificacionesController {
  constructor(private readonly servicio: NotificacionesService) {}

  @ApiQuery({ name: 'sinLeer', required: false })
  @Get()
  listar(@UsuarioActual() usuario: UsuarioSesion, @Query('sinLeer', new DefaultValuePipe(false), ParseBoolPipe) sinLeer: boolean) {
    return this.servicio.listar(usuario.id, sinLeer);
  }

  @Patch(':id/leida')
  marcar(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.marcarLeida(usuario.id, id);
  }
}
