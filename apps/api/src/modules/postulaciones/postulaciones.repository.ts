import { Injectable } from '@nestjs/common';
import { EstadoPostulacion } from '@talentbridge/shared';
import { DatabaseService, Ejecutor } from '../../database/database.service';

export interface PostulacionBase {
  id: string;
  estado: EstadoPostulacion;
  candidatoId: string;
  vacanteId: string;
  empresaId: string;
  cargo: string;
  candidatoUsuarioId: string;
  empresaUsuarioId: string;
}

@Injectable()
export class PostulacionesRepository {
  constructor(private readonly db: DatabaseService) {}

  candidato(id: string) {
    return this.db.uno<{ bloqueado_postulaciones_hasta: Date | null }>(
      'select bloqueado_postulaciones_hasta from candidatos where id = $1',
      [id],
    );
  }

  vacanteParaPostular(id: string) {
    return this.db.uno<{ estado: string; vencida: boolean; cupo: number | null; postulados: number }>(
      `select v.estado, v.fecha_limite < current_date as vencida, v.cupo_maximo_postulaciones as cupo,
              (select count(*) from postulaciones p where p.vacante_id = v.id and p.estado <> 'cancelada')::int as postulados
       from vacantes v where v.id = $1`,
      [id],
    );
  }

  crear(candidatoId: string, vacanteId: string) {
    return this.db.uno<{ id: string; estado: string; compatibilidad: string }>(
      `insert into postulaciones (candidato_id, vacante_id, hoja_vida_id)
       values ($1, $2, (select id from hojas_vida where candidato_id = $1 and es_actual))
       returning id, estado, compatibilidad`,
      [candidatoId, vacanteId],
    );
  }

  obtener(id: string, ejecutor?: Ejecutor) {
    return this.db.uno<PostulacionBase>(
      `select p.id, p.estado, p.candidato_id as "candidatoId", p.vacante_id as "vacanteId", v.empresa_id as "empresaId", v.cargo,
              c.usuario_id as "candidatoUsuarioId", e.usuario_id as "empresaUsuarioId"
       from postulaciones p
       join vacantes v on v.id = p.vacante_id
       join empresas e on e.id = v.empresa_id
       join candidatos c on c.id = p.candidato_id
       where p.id = $1`,
      [id],
      ejecutor,
    );
  }

  cambiarEstado(id: string, anterior: EstadoPostulacion, nuevo: EstadoPostulacion, autor: string, observacion: string | null, ejecutor: Ejecutor) {
    return Promise.all([
      ejecutor.query('update postulaciones set estado = $2 where id = $1', [id, nuevo]),
      ejecutor.query(
        `insert into historial_estados_postulacion (postulacion_id, estado_anterior, estado_nuevo, cambiado_por, observacion)
         values ($1, $2, $3, $4, $5)`,
        [id, anterior, nuevo, autor, observacion],
      ),
    ]);
  }

  async cancelarOtrasActivas(candidatoId: string, excepto: string, autor: string, ejecutor: Ejecutor) {
    const r = await ejecutor.query<{ id: string; estado: EstadoPostulacion }>(
      `select id, estado from postulaciones
       where candidato_id = $1 and id <> $2 and estado in ('recibida', 'en_revision', 'preseleccionado', 'entrevista')
       for update`,
      [candidatoId, excepto],
    );
    for (const p of r.rows) {
      await this.cambiarEstado(p.id, p.estado, 'cancelada', autor, 'Cancelada automáticamente: el candidato fue seleccionado en otro proceso', ejecutor);
    }
    return r.rows.map(p => p.id);
  }

  async diasBloqueo() {
    const r = await this.db.uno<{ valor: string }>(`select valor from configuracion_sistema where clave = 'dias_bloqueo_abandono'`);
    return Number(r?.valor ?? 30);
  }

  bloquearCandidato(candidatoId: string, dias: number, ejecutor: Ejecutor) {
    return ejecutor.query(
      `update candidatos set bloqueado_postulaciones_hasta = now() + make_interval(days => $2),
              motivo_bloqueo = 'Abandonó un proceso en etapa avanzada'
       where id = $1`,
      [candidatoId, dias],
    );
  }

  delCandidato(candidatoId: string) {
    return this.db.consultar(
      `select p.id, p.estado, p.compatibilidad, p.fecha_postulacion as "fechaPostulacion",
              v.id as "vacanteId", v.cargo, e.razon_social as empresa,
              coalesce((select json_agg(json_build_object('estado', h.estado_nuevo, 'fecha', h.fecha, 'observacion', h.observacion) order by h.fecha)
                        from historial_estados_postulacion h where h.postulacion_id = p.id), '[]') as historial,
              exists (select 1 from preentrevistas pe where pe.postulacion_id = p.id and pe.estado in ('pendiente', 'en_progreso')) as "preentrevistaPendiente",
              exists (select 1 from calificaciones_empresa ce where ce.postulacion_id = p.id) as calificada
       from postulaciones p
       join vacantes v on v.id = p.vacante_id
       join empresas e on e.id = v.empresa_id
       where p.candidato_id = $1
       order by p.fecha_postulacion desc`,
      [candidatoId],
    );
  }

  deVacante(vacanteId: string, estado?: string) {
    return this.db.consultar(
      `select p.id, p.estado, p.compatibilidad, p.fecha_postulacion as "fechaPostulacion",
              c.id as "candidatoId", c.nombres || ' ' || c.apellidos as candidato, c.titular_profesional as titular,
              fn_anios_experiencia(c.id) as "aniosExperiencia",
              rank() over (order by p.compatibilidad desc nulls last) as puesto
       from postulaciones p
       join candidatos c on c.id = p.candidato_id
       where p.vacante_id = $1 and p.estado <> 'cancelada' and ($2::estado_postulacion is null or p.estado = $2::estado_postulacion)
       order by p.compatibilidad desc nulls last, p.fecha_postulacion`,
      [vacanteId, estado ?? null],
    );
  }

  empresaDeVacante(vacanteId: string) {
    return this.db.uno<{ empresaId: string }>('select empresa_id as "empresaId" from vacantes where id = $1', [vacanteId]);
  }
}
