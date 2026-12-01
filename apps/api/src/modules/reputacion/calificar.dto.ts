import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CalificarDto {
  @IsInt() @Min(1) @Max(5) comunicacion!: number;
  @IsInt() @Min(1) @Max(5) trato!: number;
  @IsInt() @Min(1) @Max(5) cumplimiento!: number;
  @IsBoolean() recibioRetroalimentacion!: boolean;
  @IsOptional() @IsString() @MaxLength(1000) comentario?: string;
  @IsOptional() @IsBoolean() anonima?: boolean;
}
