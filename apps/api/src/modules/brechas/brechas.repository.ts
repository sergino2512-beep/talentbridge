import { Injectable } from '@nestjs/common';
import { Brecha, EstadoCurso } from '@talentbridge/shared';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class BrechasRepository {
  constructor(private readonly db: DatabaseService) {}

  brechas(candidatoId: string, vacanteId: string) {
    return this.db.consultar<Brecha & Record<string, unknown>>(
      `select habilidad_id as "habilidadId", habilidad, curso_id as "cursoId", curso, proveedor, url, duracion_horas as "duracionHoras"
       from fn_brechas($1, $2)`,
      [candidatoId, vacanteId],
    );
  }

  async sugerirRuta(candidatoId: string, vacanteId: string) {
    const r = await this.db.uno<{ total: number }>('select fn_sugerir_ruta($1, $2) as total', [candidatoId, vacanteId]);
    return r?.total ?? 0;
  }

  ruta(candidatoId: string) {
    return this.db.consultar(
      `select cc.curso_id as "cursoId", cu.nombre as curso, cu.proveedor, cu.url, cu.duracion_horas as "duracionHoras",
              cc.estado, cc.progreso, cc.fecha_inicio as "fechaInicio", cc.fecha_fin as "fechaFin",
              v.id as "vacanteId", v.cargo as "vacanteObjetivo",
              case when v.id is null then null else fn_calcular_compatibilidad($1, v.id) end as "compatibilidadActual",
              coalesce((select json_agg(h.nombre) from curso_habilidades chb join habilidades h on h.id = chb.habilidad_id where chb.curso_id = cu.id), '[]') as otorga
       from candidato_cursos cc
       join cursos cu on cu.id = cc.curso_id
       left join vacantes v on v.id = cc.vacante_objetivo_id
       where cc.candidato_id = $1
       order by case cc.estado when 'en_curso' then 1 when 'inscrito' then 2 when 'sugerido' then 3 when 'completado' then 4 else 5 end`,
      [candidatoId],
    );
  }

  actualizarCurso(candidatoId: string, cursoId: number, estado: EstadoCurso, progreso: number, certificadoUrl?: string) {
    return this.db.uno(
      `update candidato_cursos set
         estado = $3::estado_curso_candidato,
         progreso = $4,
         fecha_inicio = case when $3::estado_curso_candidato in ('inscrito', 'en_curso', 'completado') then coalesce(fecha_inicio, current_date) else fecha_inicio end,
         fecha_fin = case when $3::estado_curso_candidato = 'completado' then current_date else null end,
         certificado_url = coalesce($5, certificado_url)
       where candidato_id = $1 and curso_id = $2
       returning curso_id as "cursoId", estado, progreso`,
      [candidatoId, cursoId, estado, progreso, certificadoUrl ?? null],
    );
  }
}
