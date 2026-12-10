import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class NotificacionesRepository {
  constructor(private readonly db: DatabaseService) {}

  crear(usuarioId: string, tipo: string, titulo: string, mensaje: string, entidad: string, entidadId: string) {
    return this.db.consultar(
      `insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
       select $1, $2::tipo_notificacion, $3, $4, $5, $6
       where coalesce((select en_app from preferencias_notificacion where usuario_id = $1 and tipo = $2::tipo_notificacion), true)`,
      [usuarioId, tipo, titulo, mensaje, entidad, entidadId],
    );
  }

  listar(usuarioId: string, soloSinLeer: boolean) {
    return this.db.consultar(
      `select id, tipo, titulo, mensaje, entidad, entidad_id as "entidadId", leida, creado_en as fecha
       from notificaciones where usuario_id = $1 and (not $2 or not leida)
       order by creado_en desc limit 50`,
      [usuarioId, soloSinLeer],
    );
  }

  marcarLeida(usuarioId: string, id: string) {
    return this.db.uno('update notificaciones set leida = true where id = $1 and usuario_id = $2 returning id', [id, usuarioId]);
  }

  datosPostulacion(id: string) {
    return this.db.uno<{ empresaUsuarioId: string; candidato: string; cargo: string }>(
      `select e.usuario_id as "empresaUsuarioId", c.nombres || ' ' || c.apellidos as candidato, v.cargo
       from postulaciones p join vacantes v on v.id = p.vacante_id join empresas e on e.id = v.empresa_id
       join candidatos c on c.id = p.candidato_id where p.id = $1`,
      [id],
    );
  }
}
