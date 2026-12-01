import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class MatchRepository {
  constructor(private readonly db: DatabaseService) {}

  recomendadas(candidatoId: string, limite: number) {
    return this.db.consultar(
      `select v.id, v.cargo, e.razon_social as empresa, c.nombre as ciudad, v.modalidad,
              v.salario_min as "salarioMin", v.salario_max as "salarioMax",
              fn_calcular_compatibilidad($1, v.id) as compatibilidad
       from vacantes v
       join empresas e on e.id = v.empresa_id
       left join ciudades c on c.id = v.ciudad_id
       where v.estado = 'activa' and v.fecha_limite >= current_date
         and not exists (select 1 from postulaciones p where p.vacante_id = v.id and p.candidato_id = $1 and p.estado <> 'cancelada')
       order by compatibilidad desc, v.fecha_publicacion desc
       limit $2`,
      [candidatoId, limite],
    );
  }

  detalle(candidatoId: string, vacanteId: string) {
    return this.db.uno(
      `select fn_calcular_compatibilidad($1, $2) as compatibilidad,
              fn_anios_experiencia($1) as "aniosCandidato",
              v.experiencia_minima_anios as "aniosRequeridos",
              v.modalidad = any (c.modalidades_preferidas) or cardinality(c.modalidades_preferidas) = 0 as "modalidadCoincide",
              coalesce((select json_agg(json_build_object('id', h.id, 'nombre', h.nombre, 'obligatoria', vh.obligatoria, 'tiene', ch.habilidad_id is not null))
                        from vacante_habilidades vh
                        join habilidades h on h.id = vh.habilidad_id
                        left join candidato_habilidades ch on ch.habilidad_id = vh.habilidad_id and ch.candidato_id = $1
                        where vh.vacante_id = $2), '[]') as habilidades
       from vacantes v, candidatos c
       where v.id = $2 and c.id = $1`,
      [candidatoId, vacanteId],
    );
  }

  candidatosRecomendados(vacanteId: string, limite: number) {
    return this.db.consultar(
      `select c.id, c.nombres || ' ' || c.apellidos as candidato, c.titular_profesional as titular,
              fn_calcular_compatibilidad(c.id, $1) as compatibilidad,
              exists (select 1 from postulaciones p where p.candidato_id = c.id and p.vacante_id = $1) as postulado
       from candidatos c
       where c.visible_en_busquedas and c.disponible
       order by compatibilidad desc
       limit $2`,
      [vacanteId, limite],
    );
  }

  empresaDeVacante(vacanteId: string) {
    return this.db.uno<{ empresaId: string }>('select empresa_id as "empresaId" from vacantes where id = $1', [vacanteId]);
  }
}
