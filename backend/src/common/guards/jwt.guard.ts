import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { DatabaseService } from '../../database/database.service';
import { ES_PUBLICO, UsuarioSesion } from '../sesion';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    private readonly db: DatabaseService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const publico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [ctx.getHandler(), ctx.getClass()]);
    const req = ctx.switchToHttp().getRequest();
    const cabecera: string | undefined = req.headers.authorization;
    const token = cabecera?.startsWith('Bearer ') ? cabecera.slice(7) : null;

    if (!token) {
      if (publico) return true;
      throw new UnauthorizedException('Debes iniciar sesión');
    }

    let sub: string;
    try {
      const datos = jwt.verify(token, this.config.getOrThrow<string>('JWT_SECRET')) as jwt.JwtPayload;
      sub = String(datos.sub);
    } catch {
      if (publico) return true;
      throw new UnauthorizedException('La sesión expiró o no es válida');
    }

    const usuario = await this.db.uno<UsuarioSesion & { estado: string }>(
      `select u.id, u.correo, u.rol, u.estado, coalesce(c.id, e.id) as "perfilId"
       from usuarios u
       left join candidatos c on c.usuario_id = u.id
       left join empresas e on e.usuario_id = u.id
       where u.id = $1`,
      [sub],
    );
    if (!usuario || ['suspendida', 'eliminada'].includes(usuario.estado)) {
      throw new UnauthorizedException('La cuenta no está activa');
    }
    req.usuario = { id: usuario.id, correo: usuario.correo, rol: usuario.rol, perfilId: usuario.perfilId };
    return true;
  }
}
