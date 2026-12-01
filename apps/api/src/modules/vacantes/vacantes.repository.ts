import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { BuscarVacantesDto, CrearVacanteDto } from './dto/vacantes.dto';

const POR_PAGINA = 20;

@Injectable()
export class VacantesRepository {
  constructor(private readonly db: DatabaseService) {}

  buscar(f: BuscarVacantesDto, candidatoId: string | null) {
    const params: unknown[] = [candidatoId];
    const filtros = [`v.estado = 'activa'`, 'v.fecha_limite >= current_date'];
    const agregar = (sql: string, valor: unknown) => {
      params.push(valor);
      filtros.push(sql.replace('?', `$${params.length}`));
    };
    if (f.q) agregar(`v.busqueda @@ websearch_to_tsquery('spanish', ?)`, f.q);
    if (f.ciudad) agregar('v.ciudad_id = ?', f.ciudad);
    if (f.modalidad) agregar('v.modalidad = ?', f.modalidad);
    if (f.contrato) agregar('v.tipo_contrato_id = ?', f.contrato);
    if (f.salario_min) agregar('coalesce(v.salario_max, v.salario_min) >= ?', f.salario_min);
    if (f.experiencia !== undefined) agregar('v.experiencia_minima_anios <= ?', f.experiencia);

    const orden = {
      recientes: 'v.fecha_publicacion desc',
      salario: 'v.salario_max desc nulls last',
      cierre: 'v.fecha_limite asc',
      compatibilidad: 'compatibilidad desc nulls last, v.fecha_publicacion desc',
    }[f.orden ?? (candidatoId ? 'compatibilidad' : 'recientes')];

    params.push(POR_PAGINA, ((f.pagina ?? 1) - 1) * POR_PAGINA);
    return this.db.consultar(
      `select v.id, v.cargo, e.razon_social as empresa, e.id as "empresaId", c.nombre as ciudad, v.modalidad,
              v.salario_min as "salarioMin", v.salario_max as "salarioMax", tc.nombre as contrato,
              v.experiencia_minima_anios as "experienciaMinima", v.fecha_limite as "fechaLimite",
              case when $1::uuid is null then null else fn_calcular_compatibilidad($1::uuid, v.id) end as compatibilidad
       from vacantes v
       join empresas e on e.id = v.empresa_id
       join tipos_contrato tc on tc.id = v.tipo_contrato_id
       left join ciudades c on c.id = v.ciudad_id
       where ${filtros.join(' and ')}
       order by ${orden}
       limit $${params.length - 1} offset $${params.length}`,
      params,
    );
  }

  detalle(id: string) {
    return this.db.uno<{ id: string; empresaId: string; estado: string; cargo: string }>(
      `select v.*, v.empresa_id as "empresaId", e.razon_social as empresa, e.verificada, c.nombre as ciudad, tc.nombre as contrato,
              coalesce((select json_agg(r.descripcion) from vacante_requisitos r where r.vacante_id = v.id), '[]') as requisitos,
              coalesce((select json_agg(json_build_object('id', h.id, 'nombre', h.nombre, 'obligatoria', vh.obligatoria))
                        from vacante_habilidades vh join habilidades h on h.id = vh.habilidad_id where vh.vacante_id = v.id), '[]') as habilidades,
              (select count(*) from postulaciones p where p.vacante_id = v.id and p.estado <> 'cancelada')::int as postulados
       from vacantes v
       join empresas e on e.id = v.empresa_id
       join tipos_contrato tc on tc.id = v.tipo_contrato_id
       left join ciudades c on c.id = v.ciudad_id
       where v.id = $1 and v.estado <> 'eliminada'`,
      [id],
    );
  }

  crear(empresaId: string, d: CrearVacanteDto) {
    return this.db.transaccion(async cx => {
      const v = await this.db.uno<{ id: string }>(
        `insert into vacantes (empresa_id, area_id, cargo, descripcion, experiencia_minima_anios, salario_min, salario_max, salario_a_convenir,
                               modalidad, ciudad_id, direccion, tipo_contrato_id, tipo_empleo_id, cupo_maximo_postulaciones, fecha_limite)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) returning id`,
        [empresaId, d.areaId ?? null, d.cargo, d.descripcion, d.experienciaMinima, d.salarioMin ?? null, d.salarioMax ?? null,
          d.salarioAConvenir ?? false, d.modalidad, d.ciudadId ?? null, d.direccion ?? null, d.tipoContratoId, d.tipoEmpleoId ?? null,
          d.cupoMaximo ?? null, d.fechaLimite],
        cx,
      );
      for (const r of d.requisitos) {
        await cx.query('insert into vacante_requisitos (vacante_id, descripcion) values ($1, $2)', [v!.id, r]);
      }
      for (const h of d.habilidades) {
        await cx.query('insert into vacante_habilidades (vacante_id, habilidad_id, obligatoria) values ($1, $2, $3)', [v!.id, h.habilidadId, h.obligatoria]);
      }
      return v!;
    });
  }

  tienePostulaciones(id: string) {
    return this.db.uno<{ total: number }>(`select count(*)::int as total from postulaciones where vacante_id = $1`, [id]);
  }

  cambiarEstado(id: string, estado: string, fechaLimite?: string) {
    return this.db.uno(
      `update vacantes set estado = $2, fecha_limite = coalesce($3::date, fecha_limite) where id = $1 returning id, estado, fecha_limite as "fechaLimite"`,
      [id, estado, fechaLimite ?? null],
    );
  }

  eliminar(id: string) {
    return this.db.consultar('delete from vacantes where id = $1', [id]);
  }

  propias(empresaId: string, estado?: string) {
    return this.db.consultar(
      `select v.id, v.cargo, v.estado, v.fecha_limite as "fechaLimite", count(p.id)::int as postulados,
              round(avg(p.compatibilidad), 1) as "compatibilidadPromedio"
       from vacantes v
       left join postulaciones p on p.vacante_id = v.id and p.estado <> 'cancelada'
       where v.empresa_id = $1 and v.estado <> 'eliminada' and ($2::estado_vacante is null or v.estado = $2::estado_vacante)
       group by v.id
       order by v.creado_en desc`,
      [empresaId, estado ?? null],
    );
  }
}
