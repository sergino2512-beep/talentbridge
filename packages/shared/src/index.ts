export type Rol = 'candidato' | 'empresa' | 'administrador';

export type Modalidad = 'presencial' | 'remoto' | 'hibrido';

export type EstadoVacante = 'pendiente_aprobacion' | 'activa' | 'inactiva' | 'cerrada' | 'rechazada' | 'eliminada';

export type EstadoPostulacion =
  | 'recibida'
  | 'en_revision'
  | 'preseleccionado'
  | 'entrevista'
  | 'seleccionado'
  | 'rechazado'
  | 'cancelada';

export type EstadoCurso = 'sugerido' | 'inscrito' | 'en_curso' | 'completado' | 'abandonado';

export const ESTADOS_FINALES: EstadoPostulacion[] = ['seleccionado', 'rechazado', 'cancelada'];

export const TRANSICIONES_EMPRESA: Record<EstadoPostulacion, EstadoPostulacion[]> = {
  recibida: ['en_revision', 'rechazado'],
  en_revision: ['preseleccionado', 'rechazado'],
  preseleccionado: ['entrevista', 'rechazado'],
  entrevista: ['seleccionado', 'rechazado'],
  seleccionado: [],
  rechazado: [],
  cancelada: [],
};

export interface VacanteResumen {
  id: string;
  cargo: string;
  empresa: string;
  empresaId: string;
  ciudad: string | null;
  modalidad: Modalidad;
  salarioMin: number | null;
  salarioMax: number | null;
  contrato: string;
  experienciaMinima: number;
  fechaLimite: string;
}
