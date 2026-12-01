import { Injectable } from '@nestjs/common';
import { IndiceEmpleabilidad } from '@talentbridge/shared';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class EmpleabilidadRepository {
  constructor(private readonly db: DatabaseService) {}

  ultimo(candidatoId: string) {
    return this.db.uno<IndiceEmpleabilidad & Record<string, unknown>>(
      `select puntaje::float as puntaje, dias_estimados as "diasEstimados", factores, recomendaciones, calculado_en as "calculadoEn"
       from indices_empleabilidad where candidato_id = $1 order by calculado_en desc limit 1`,
      [candidatoId],
    );
  }

  historial(candidatoId: string) {
    return this.db.consultar(
      `select puntaje::float as puntaje, dias_estimados as "diasEstimados", calculado_en as "calculadoEn"
       from indices_empleabilidad where candidato_id = $1 order by calculado_en desc limit 12`,
      [candidatoId],
    );
  }

  calcular(candidatoId: string) {
    return this.db.consultar('select fn_calcular_empleabilidad($1)', [candidatoId]);
  }

  fuente() {
    return this.db.uno<{ fuente: string; anio: number }>('select fuente, anio from referencias_insercion order by anio desc limit 1');
  }
}
