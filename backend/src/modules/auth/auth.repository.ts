import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

export interface CuentaLogin {
  id: string;
  correo: string;
  rol: string;
  estado: string;
  intentos_fallidos: number;
  bloqueado_hasta: Date | null;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly db: DatabaseService) {}

  buscarPorCorreo(correo: string) {
    return this.db.uno<CuentaLogin>(
      'select id, correo, rol, estado, intentos_fallidos, bloqueado_hasta from usuarios where correo = $1',
      [correo],
    );
  }

  async parametros() {
    const filas = await this.db.consultar<{ clave: string; valor: string }>(
      `select clave, valor from configuracion_sistema where clave in ('max_intentos_login', 'minutos_bloqueo_login', 'minutos_expiracion_sesion')`,
    );
    const p = Object.fromEntries(filas.map(f => [f.clave, Number(f.valor)]));
    return { maxIntentos: p.max_intentos_login ?? 5, minutosBloqueo: p.minutos_bloqueo_login ?? 15, minutosSesion: p.minutos_expiracion_sesion ?? 60 };
  }

  async claveLocalValida(id: string, clave: string) {
    const r = await this.db.uno<{ ok: boolean }>(
      'select encrypted_password = crypt($2, encrypted_password) as ok from auth.users where id = $1',
      [id, clave],
    );
    return !!r?.ok;
  }

  registrarFallo(id: string, maxIntentos: number, minutosBloqueo: number) {
    return this.db.uno<{ intentos_fallidos: number; bloqueado_hasta: Date | null }>(
      `update usuarios set
         intentos_fallidos = case when intentos_fallidos + 1 >= $2 then 0 else intentos_fallidos + 1 end,
         bloqueado_hasta = case when intentos_fallidos + 1 >= $2 then now() + make_interval(mins => $3) else bloqueado_hasta end
       where id = $1
       returning intentos_fallidos, bloqueado_hasta`,
      [id, maxIntentos, minutosBloqueo],
    );
  }

  registrarExito(id: string) {
    return this.db.consultar(
      'update usuarios set intentos_fallidos = 0, bloqueado_hasta = null, ultimo_acceso = now() where id = $1',
      [id],
    );
  }

  perfil(id: string) {
    return this.db.uno(
      `select u.id, u.correo, u.rol, u.estado,
              coalesce(c.nombres || ' ' || c.apellidos, e.razon_social, 'Administrador') as nombre,
              coalesce(c.id, e.id) as "perfilId"
       from usuarios u
       left join candidatos c on c.usuario_id = u.id
       left join empresas e on e.usuario_id = u.id
       where u.id = $1`,
      [id],
    );
  }
}
