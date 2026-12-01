import { ContextoEvaluacion, EvaluacionPreentrevista, IaClient, RespuestaEvaluar } from './ia.client';

export class EvaluadorLocal extends IaClient {
  async evaluarPreentrevista(contexto: ContextoEvaluacion, respuestas: RespuestaEvaluar[]): Promise<EvaluacionPreentrevista> {
    const claves = contexto.habilidades.map(h => h.toLowerCase());
    const evaluadas = respuestas.map(r => {
      const texto = r.respuesta.toLowerCase();
      const largo = Math.min(r.respuesta.trim().length / 300, 1);
      const menciones = claves.filter(k => texto.includes(k)).length;
      const ejemplo = /(por ejemplo|en mi proyecto|cuando|una vez|en el sena)/.test(texto) ? 1 : 0;
      const puntaje = Math.max(1, Math.min(10, Math.round(3 + largo * 4 + Math.min(menciones, 2) + ejemplo)));
      const retroalimentacion = puntaje >= 8
        ? 'Respuesta clara y con ejemplos concretos.'
        : largo < 0.4
          ? 'Amplía la respuesta: explica el contexto, lo que hiciste y el resultado.'
          : 'Agrega un ejemplo real de un proyecto para respaldar lo que dices.';
      return { orden: r.orden, puntaje, retroalimentacion };
    });
    const total = Math.round((evaluadas.reduce((s, e) => s + e.puntaje, 0) / (evaluadas.length * 10)) * 100);
    return {
      puntaje: total,
      resumen: `Pre-entrevista para ${contexto.cargo}: ${evaluadas.filter(e => e.puntaje >= 7).length} de ${evaluadas.length} respuestas sólidas. Evaluación automática local; revisar antes de decidir.`,
      fortalezas: evaluadas.filter(e => e.puntaje >= 7).map(e => respuestas.find(r => r.orden === e.orden)!.pregunta),
      alertas: evaluadas.filter(e => e.puntaje < 5).map(e => respuestas.find(r => r.orden === e.orden)!.pregunta),
      respuestas: evaluadas,
      modelo: 'evaluador-local',
    };
  }
}
