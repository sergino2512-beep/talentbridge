import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Publico, UsuarioActual, UsuarioSesion } from '../common/sesion';
import { AuthService } from '../services/auth.service';

export class LoginDto {
  @IsEmail({}, { message: 'Escribe un correo válido' })
  correo!: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña tiene mínimo 8 caracteres' })
  clave!: string;
}

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly servicio: AuthService) {}

  @Publico()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.servicio.login(dto.correo, dto.clave);
  }

  @ApiBearerAuth()
  @Get('me')
  me(@UsuarioActual() usuario: UsuarioSesion) {
    return this.servicio.perfil(usuario.id);
  }
}
