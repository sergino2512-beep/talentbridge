export interface RespuestaEvaluar {
  orden: number;
  pregunta: string;
  respuesta: string;
}

export interface ContextoEvaluacion {
  cargo: string;
  habilidades: string[];
}

export interface EvaluacionRespuesta {
  orden: number;
  puntaje: number;
  retroalimentacion: string;
}

export interface EvaluacionPreentrevista {
  puntaje: number;
  resumen: string;
  fortalezas: string[];
  alertas: string[];
  respuestas: EvaluacionRespuesta[];
  modelo: string;
}

export abstract class IaClient {
  abstract evaluarPreentrevista(contexto: ContextoEvaluacion, respuestas: RespuestaEvaluar[]): Promise<EvaluacionPreentrevista>;
}
