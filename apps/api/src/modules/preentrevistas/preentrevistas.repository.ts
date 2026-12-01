import { Injectable } from '@nestjs/common';
import { DatabaseService, Ejecutor } from '../../database/database.service';
import { EvaluacionPreentrevista } from '../../ia/ia.client';

export interface PreentrevistaBase {
  id: string;
  estado: string;
  vencida: boolean;
  postulacionId: string;
  candidatoId: string;
  empresaId: string;
  empresaUsuarioId: string;
  cargo: string;
  vacanteId: string;
}

@Injectable()
export class PreentrevistasRepository {
  constructor(private readonly db: DatabaseService) {}

  postulacion(id: string) {
    return this.db.uno<{ empresaId: string; estado: string }>(
      `select v.empresa_id as "empresaId", p.estado from postulaciones p join vacantes v on v.id = p.vacante_id where p.id = $1`,
      [id],
    );
  }

  async crear(postulacionId: string, cantidad: number) {
    const r = await this.db.uno<{ id: string }>('select fn_crear_preentrevista($1, $2) as id', [postulacionId, cantidad]);
    return r!.id;
  }

  base(id: string) {
    return this.db.uno<PreentrevistaBase>(
      `select pe.id, pe.estado, pe.vence_en < now() as vencida, p.id as "postulacionId", p.candidato_id as "candidatoId",
              v.empresa_id as "empresaId", e.usuario_id as "empresaUsuarioId", v.cargo, v.id as "vacanteId"
       from preentrevistas pe
       join postulaciones p on p.id = pe.postulacion_id
       join vacantes v on v.id = p.vacante_id
       join empresas e on e.id = v.empresa_id
       where pe.id = $1`,
      [id],
    );
  }

  detalle(id: string, conEvaluacion: boolean) {
    return this.db.uno(
      `select pe.id, pe.estado, pe.vence_en as "venceEn", pe.completada_en as "completadaEn",
              ${conEvaluacion ? `pe.puntaje::float as puntaje, pe.resumen, pe.fortalezas, pe.alertas, pe.modelo_ia as "modeloIa",` : ''}
              coalesce((select json_agg(json_build_object('orden', r.orden, 'pregunta', r.pregunta, 'respuesta', r.respuesta
                ${conEvaluacion ? `, 'puntaje', r.puntaje, 'retroalimentacion', r.retroalimentacion` : ''}) order by r.orden)
                from preentrevista_respuestas r where r.preentrevista_id = pe.id), '[]') as preguntas
       from preentrevistas pe where pe.id = $1`,
      [id],
    );
  }

  guardarRespuestas(id: string, respuestas: { orden: number; respuesta: string }[], ejecutor: Ejecutor) {
    return Promise.all([
      ejecutor.query(`update preentrevistas set estado = 'en_progreso', iniciada_en = coalesce(iniciada_en, now()) where id = $1`, [id]),
      ...respuestas.map(r =>
        ejecutor.query(
          'update preentrevista_respuestas set respuesta = $3, respondida_en = now() where preentrevista_id = $1 and orden = $2',
          [id, r.orden, r.respuesta],
        ),
      ),
    ]);
  }

  paraEvaluar(id: string) {
    return this.db.consultar<{ orden: number; pregunta: string; respuesta: string | null }>(
      'select orden, pregunta, respuesta from preentrevista_respuestas where preentrevista_id = $1 order by orden',
      [id],
    );
  }

  habilidadesVacante(vacanteId: string) {
    return this.db.consultar<{ nombre: string }>(
      'select h.nombre from vacante_habilidades vh join habilidades h on h.id = vh.habilidad_id where vh.vacante_id = $1',
      [vacanteId],
    );
  }

  guardarEvaluacion(id: string, ev: EvaluacionPreentrevista) {
    return this.db.transaccion(async cx => {
      for (const r of ev.respuestas) {
        await cx.query(
          'update preentrevista_respuestas set puntaje = $3, retroalimentacion = $4 where preentrevista_id = $1 and orden = $2',
          [id, r.orden, Math.round(r.puntaje), r.retroalimentacion],
        );
      }
      await cx.query(
        `update preentrevistas set estado = 'completada', puntaje = $2, resumen = $3, fortalezas = $4, alertas = $5,
                modelo_ia = $6, completada_en = now() where id = $1`,
        [id, ev.puntaje, ev.resumen, JSON.stringify(ev.fortalezas), JSON.stringify(ev.alertas), ev.modelo],
      );
    });
  }

  notificar(usuarioId: string, cargo: string, id: string) {
    return this.db.consultar(
      `insert into notificaciones (usuario_id, tipo, titulo, mensaje, entidad, entidad_id)
       values ($1, 'preentrevista', 'Pre-entrevista respondida', $2, 'preentrevista', $3)`,
      [usuarioId, `Un candidato respondió la pre-entrevista de ${cargo}`, id],
    );
  }
}
