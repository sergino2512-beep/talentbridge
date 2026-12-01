import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { MatchService } from './match.service';

@ApiTags('Match')
@ApiBearerAuth()
@Controller()
export class MatchController {
  constructor(private readonly servicio: MatchService) {}

  @Roles('candidato')
  @ApiQuery({ name: 'limite', required: false })
  @Get('candidatos/me/recomendaciones')
  recomendadas(@UsuarioActual() usuario: UsuarioSesion, @Query('limite', new DefaultValuePipe(5), ParseIntPipe) limite: number) {
    return this.servicio.recomendadas(usuario, limite);
  }

  @Roles('candidato')
  @Get('vacantes/:id/compatibilidad')
  compatibilidad(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.compatibilidad(usuario, id);
  }

  @Roles('empresa')
  @ApiQuery({ name: 'limite', required: false })
  @Get('vacantes/:id/candidatos-recomendados')
  candidatos(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Query('limite', new DefaultValuePipe(10), ParseIntPipe) limite: number) {
    return this.servicio.candidatosRecomendados(usuario, id, limite);
  }
}
