import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

export interface NuevaCalificacion {
  postulacionId: string;
  candidatoId: string;
  empresaId: string;
  comunicacion: number;
  trato: number;
  cumplimiento: number;
  retroalimentacion: boolean;
  comentario?: string;
  anonima: boolean;
}

@Injectable()
export class ReputacionRepository {
  constructor(private readonly db: DatabaseService) {}

  resumen(empresaId: string) {
    return this.db.uno(
      `select empresa_id as "empresaId", razon_social as "razonSocial", postulaciones_recibidas as "postulacionesRecibidas",
              tasa_respuesta::float as "tasaRespuesta", dias_promedio_respuesta::float as "diasPromedioRespuesta",
              calificaciones, calificacion_promedio::float as "calificacionPromedio",
              tasa_retroalimentacion::float as "tasaRetroalimentacion", sello
       from v_reputacion_empresa where empresa_id = $1`,
      [empresaId],
    );
  }

  comentarios(empresaId: string) {
    return this.db.consultar(
      `select ce.puntaje_comunicacion as comunicacion, ce.puntaje_trato as trato, ce.puntaje_cumplimiento as cumplimiento,
              ce.recibio_retroalimentacion as "recibioRetroalimentacion", ce.comentario, ce.creado_en as fecha,
              case when ce.anonima then 'Candidato anónimo' else c.nombres end as autor
       from calificaciones_empresa ce
       join candidatos c on c.id = ce.candidato_id
       where ce.empresa_id = $1 and ce.visible and ce.comentario is not null
       order by ce.creado_en desc limit 20`,
      [empresaId],
    );
  }

  postulacion(id: string) {
    return this.db.uno<{ candidatoId: string; empresaId: string }>(
      `select p.candidato_id as "candidatoId", v.empresa_id as "empresaId"
       from postulaciones p join vacantes v on v.id = p.vacante_id where p.id = $1`,
      [id],
    );
  }

  crear(c: NuevaCalificacion) {
    return this.db.uno(
      `insert into calificaciones_empresa (postulacion_id, candidato_id, empresa_id, puntaje_comunicacion, puntaje_trato,
                                           puntaje_cumplimiento, recibio_retroalimentacion, comentario, anonima)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id`,
      [c.postulacionId, c.candidatoId, c.empresaId, c.comunicacion, c.trato, c.cumplimiento, c.retroalimentacion, c.comentario ?? null, c.anonima],
    );
  }
}
