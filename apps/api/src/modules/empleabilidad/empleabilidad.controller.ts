import { Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { EmpleabilidadService } from './empleabilidad.service';

@ApiTags('Índice de empleabilidad')
@ApiBearerAuth()
@Roles('candidato')
@Controller('candidatos/me/empleabilidad')
export class EmpleabilidadController {
  constructor(private readonly servicio: EmpleabilidadService) {}

  @Get()
  consultar(@UsuarioActual() usuario: UsuarioSesion) {
    return this.servicio.consultar(usuario);
  }

  @Post('recalcular')
  recalcular(@UsuarioActual() usuario: UsuarioSesion) {
    return this.servicio.recalcular(usuario);
  }
}
