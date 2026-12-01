import { EvaluadorLocal } from './evaluador-local';

describe('EvaluadorLocal', () => {
  const ia = new EvaluadorLocal();

  it('da más puntaje a respuestas con ejemplos y habilidades de la vacante', async () => {
    const r = await ia.evaluarPreentrevista({ cargo: 'Dev', habilidades: ['React', 'Git'] }, [
      { orden: 1, pregunta: 'P1', respuesta: 'En mi proyecto del SENA usé React con hooks y Git con ramas por funcionalidad, por ejemplo en el módulo de vacantes que construimos en equipo durante tres sprints.' },
      { orden: 2, pregunta: 'P2', respuesta: 'No sé.' },
    ]);
    expect(r.respuestas[0].puntaje).toBeGreaterThan(r.respuestas[1].puntaje);
    expect(r.puntaje).toBeGreaterThanOrEqual(0);
    expect(r.puntaje).toBeLessThanOrEqual(100);
    expect(r.alertas).toContain('P2');
  });
});
