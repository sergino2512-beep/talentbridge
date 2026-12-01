import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { PreentrevistasService } from './preentrevistas.service';

export class CrearPreentrevistaDto {
  @IsOptional() @IsInt() @Min(3) @Max(10) cantidad?: number;
}

export class RespuestaDto {
  @IsInt() @Min(1) orden!: number;
  @IsString() @MaxLength(4000) respuesta!: string;
}

export class ResponderDto {
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => RespuestaDto) respuestas!: RespuestaDto[];
  @IsBoolean() finalizar!: boolean;
}

@ApiTags('Pre-entrevista con IA')
@ApiBearerAuth()
@Controller()
export class PreentrevistasController {
  constructor(private readonly servicio: PreentrevistasService) {}

  @Roles('empresa')
  @Post('postulaciones/:id/preentrevista')
  crear(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CrearPreentrevistaDto) {
    return this.servicio.crear(usuario, id, dto.cantidad);
  }

  @Roles('candidato', 'empresa')
  @Get('preentrevistas/:id')
  obtener(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.obtener(usuario, id);
  }

  @Roles('candidato')
  @Put('preentrevistas/:id/respuestas')
  responder(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Body() dto: ResponderDto) {
    return this.servicio.responder(usuario, id, dto.respuestas, dto.finalizar);
  }
}
