import { Logger } from '@nestjs/common';
import { ContextoEvaluacion, EvaluacionPreentrevista, IaClient, RespuestaEvaluar } from './ia.client';
import { EvaluadorLocal } from './evaluador-local';

export class ClaudeClient extends IaClient {
  private readonly logger = new Logger('IA');
  private readonly respaldo = new EvaluadorLocal();

  constructor(private readonly apiKey: string, private readonly modelo: string) {
    super();
  }

  async evaluarPreentrevista(contexto: ContextoEvaluacion, respuestas: RespuestaEvaluar[]): Promise<EvaluacionPreentrevista> {
    const instrucciones = [
      `Eres un reclutador técnico que evalúa una pre-entrevista para el cargo "${contexto.cargo}".`,
      `Habilidades de la vacante: ${contexto.habilidades.join(', ') || 'no especificadas'}.`,
      'Califica cada respuesta de 0 a 10 y da una retroalimentación breve y amable en español.',
      'No evalúes nombre, género, edad, origen ni otros datos personales: solo el contenido de la respuesta.',
      'Responde solo con JSON: {"puntaje":0-100,"resumen":"","fortalezas":[""],"alertas":[""],"respuestas":[{"orden":1,"puntaje":0,"retroalimentacion":""}]}',
    ].join('\n');
    const contenido = respuestas.map(r => `Pregunta ${r.orden}: ${r.pregunta}\nRespuesta: ${r.respuesta}`).join('\n\n');

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: this.modelo, max_tokens: 1500, system: instrucciones, messages: [{ role: 'user', content: contenido }] }),
      });
      if (!res.ok) throw new Error(`IA respondió ${res.status}`);
      const datos = (await res.json()) as { content: { type: string; text: string }[] };
      const texto = datos.content.find(c => c.type === 'text')?.text ?? '';
      const json = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1));
      return { ...json, modelo: this.modelo };
    } catch (e) {
      this.logger.warn(`Se usa el evaluador local: ${(e as Error).message}`);
      return this.respaldo.evaluarPreentrevista(contexto, respuestas);
    }
  }
}
