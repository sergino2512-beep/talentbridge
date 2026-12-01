import { Body, Controller, Get, Param, ParseIntPipe, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsUrl, Matches, Max, Min } from 'class-validator';
import { EstadoCurso } from '@talentbridge/shared';
import { Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { BrechasService } from './brechas.service';

export class SugerirRutaDto {
  @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, { message: 'vacanteId debe ser un UUID' }) vacanteId!: string;
}

export class ActualizarCursoDto {
  @IsIn(['sugerido', 'inscrito', 'en_curso', 'completado', 'abandonado']) estado!: EstadoCurso;
  @IsOptional() @IsInt() @Min(0) @Max(100) progreso?: number;
  @IsOptional() @IsUrl() certificadoUrl?: string;
}

@ApiTags('Ruta de cursos (brechas)')
@ApiBearerAuth()
@Roles('candidato')
@Controller()
export class BrechasController {
  constructor(private readonly servicio: BrechasService) {}

  @Get('vacantes/:id/brechas')
  brechas(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.brechas(usuario, id);
  }

  @Get('candidatos/me/ruta')
  ruta(@UsuarioActual() usuario: UsuarioSesion) {
    return this.servicio.ruta(usuario);
  }

  @Post('candidatos/me/ruta')
  sugerir(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: SugerirRutaDto) {
    return this.servicio.sugerirRuta(usuario, dto.vacanteId);
  }

  @Patch('candidatos/me/ruta/:cursoId')
  actualizar(@UsuarioActual() usuario: UsuarioSesion, @Param('cursoId', ParseIntPipe) cursoId: number, @Body() dto: ActualizarCursoDto) {
    return this.servicio.actualizar(usuario, cursoId, dto.estado, dto.progreso, dto.certificadoUrl);
  }
}
