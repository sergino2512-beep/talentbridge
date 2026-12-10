import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EstadoPostulacion } from '@talentbridge/shared';
import { Roles, UsuarioActual, UsuarioSesion } from '../common/sesion';
import { PostulacionesService } from '../services/postulaciones.service';

export class CambiarEstadoPostulacionDto {
  @IsIn(['en_revision', 'preseleccionado', 'entrevista', 'seleccionado', 'rechazado'])
  estado!: EstadoPostulacion;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;
}

@ApiTags('Postulaciones')
@ApiBearerAuth()
@Controller()
export class PostulacionesController {
  constructor(private readonly servicio: PostulacionesService) {}

  @Roles('candidato')
  @Post('vacantes/:id/postulaciones')
  postular(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) vacanteId: string) {
    return this.servicio.postular(usuario, vacanteId);
  }

  @Roles('candidato')
  @Get('candidatos/me/postulaciones')
  mias(@UsuarioActual() usuario: UsuarioSesion) {
    return this.servicio.mias(usuario);
  }

  @Roles('candidato')
  @Patch('postulaciones/:id/cancelar')
  cancelar(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.cancelar(usuario, id);
  }

  @Roles('empresa')
  @Patch('postulaciones/:id/estado')
  cambiarEstado(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CambiarEstadoPostulacionDto) {
    return this.servicio.cambiarEstado(usuario, id, dto.estado, dto.observacion);
  }

  @Roles('empresa')
  @ApiQuery({ name: 'estado', required: false })
  @Get('vacantes/:id/postulaciones')
  deVacante(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Query('estado') estado?: string) {
    return this.servicio.deVacante(usuario, id, estado);
  }
}
