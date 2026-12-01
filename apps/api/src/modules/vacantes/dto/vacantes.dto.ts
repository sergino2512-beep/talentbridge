import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique, IsArray, IsBoolean, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Max, Min, MinLength, ValidateNested,
} from 'class-validator';
import { Modalidad } from '@talentbridge/shared';

const MODALIDADES: Modalidad[] = ['presencial', 'remoto', 'hibrido'];

export class BuscarVacantesDto {
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() ciudad?: number;
  @ApiPropertyOptional({ enum: MODALIDADES }) @IsOptional() @IsIn(MODALIDADES) modalidad?: Modalidad;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() contrato?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() salario_min?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) experiencia?: number;
  @ApiPropertyOptional({ enum: ['recientes', 'salario', 'cierre', 'compatibilidad'] })
  @IsOptional() @IsIn(['recientes', 'salario', 'cierre', 'compatibilidad']) orden?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) pagina?: number;
}

export class HabilidadVacanteDto {
  @IsInt() habilidadId!: number;
  @IsBoolean() obligatoria!: boolean;
}

export class CrearVacanteDto {
  @IsString() @Length(3, 120) cargo!: string;
  @IsString() @MinLength(50, { message: 'La descripción debe tener mínimo 50 caracteres' }) descripcion!: string;
  @IsOptional() @IsInt() areaId?: number;
  @IsInt() @Min(0) @Max(40) experienciaMinima!: number;
  @IsOptional() @IsNumber() @Min(0) salarioMin?: number;
  @IsOptional() @IsNumber() @Min(0) salarioMax?: number;
  @IsOptional() @IsBoolean() salarioAConvenir?: boolean;
  @IsIn(MODALIDADES) modalidad!: Modalidad;
  @IsOptional() @IsInt() ciudadId?: number;
  @IsOptional() @IsString() direccion?: string;
  @IsInt() tipoContratoId!: number;
  @IsOptional() @IsInt() tipoEmpleoId?: number;
  @IsOptional() @IsInt() @Min(1) cupoMaximo?: number;
  @IsDateString() fechaLimite!: string;
  @IsArray() @ArrayUnique() @IsString({ each: true }) requisitos!: string[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => HabilidadVacanteDto) habilidades!: HabilidadVacanteDto[];
}

export class CambiarEstadoVacanteDto {
  @IsIn(['activa', 'inactiva', 'cerrada', 'eliminada']) estado!: 'activa' | 'inactiva' | 'cerrada' | 'eliminada';
  @IsOptional() @IsDateString() fechaLimite?: string;
}
