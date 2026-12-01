import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { ReputacionService } from './reputacion.service';
import { CalificarDto } from './calificar.dto';

@ApiTags('Reputación de empresas')
@ApiBearerAuth()
@Controller()
export class ReputacionController {
  constructor(private readonly servicio: ReputacionService) {}

  @Publico()
  @Get('empresas/:id/reputacion')
  consultar(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.consultar(id);
  }

  @Roles('candidato')
  @Post('postulaciones/:id/calificacion')
  calificar(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CalificarDto) {
    return this.servicio.calificar(usuario, id, dto);
  }
}
