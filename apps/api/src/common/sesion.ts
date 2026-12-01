import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol } from '@talentbridge/shared';

export interface UsuarioSesion {
  id: string;
  correo: string;
  rol: Rol;
  perfilId: string | null;
}

export const ES_PUBLICO = 'esPublico';
export const ROLES = 'roles';

export const Publico = () => SetMetadata(ES_PUBLICO, true);

export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);

export const UsuarioActual = createParamDecorator((_: unknown, ctx: ExecutionContext): UsuarioSesion | undefined => {
  return ctx.switchToHttp().getRequest().usuario;
});
