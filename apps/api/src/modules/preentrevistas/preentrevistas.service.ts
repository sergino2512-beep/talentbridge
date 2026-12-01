import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ESTADOS_FINALES, EstadoPostulacion } from '@talentbridge/shared';
import { DatabaseService } from '../../database/database.service';
import { IaClient } from '../../ia/ia.client';
import { UsuarioSesion } from '../../common/sesion';
import { PreentrevistasRepository } from './preentrevistas.repository';

@Injectable()
export class PreentrevistasService {
  constructor(
    private readonly repo: PreentrevistasRepository,
    private readonly db: DatabaseService,
    private readonly ia: IaClient,
  ) {}

  async crear(usuario: UsuarioSesion, postulacionId: string, cantidad = 5) {
    const p = await this.repo.postulacion(postulacionId);
    if (!p) throw new NotFoundException('La postulación no existe');
    if (p.empresaId !== usuario.perfilId) throw new ForbiddenException('La postulación no es de tus vacantes');
    if (ESTADOS_FINALES.includes(p.estado as EstadoPostulacion)) throw new BadRequestException('El proceso ya terminó');
    const id = await this.repo.crear(postulacionId, cantidad);
    return this.repo.detalle(id, false);
  }

  async obtener(usuario: UsuarioSesion, id: string) {
    const b = await this.acceso(usuario, id);
    const esEmpresa = usuario.rol === 'empresa';
    return this.repo.detalle(id, esEmpresa || b.estado === 'completada');
  }

  async responder(usuario: UsuarioSesion, id: string, respuestas: { orden: number; respuesta: string }[], finalizar: boolean) {
    const b = await this.acceso(usuario, id);
    if (usuario.rol !== 'candidato') throw new ForbiddenException('Solo el candidato responde la pre-entrevista');
    if (!['pendiente', 'en_progreso'].includes(b.estado)) throw new BadRequestException('La pre-entrevista ya fue enviada');
    if (b.vencida) throw new BadRequestException('La pre-entrevista venció');

    await this.db.transaccion(cx => this.repo.guardarRespuestas(id, respuestas, cx));
    if (!finalizar) return this.repo.detalle(id, false);

    const todas = await this.repo.paraEvaluar(id);
    const faltan = todas.filter(r => !r.respuesta || r.respuesta.trim().length < 20).map(r => r.orden);
    if (faltan.length) throw new BadRequestException(`Responde todas las preguntas antes de enviar (faltan: ${faltan.join(', ')})`);

    const habilidades = (await this.repo.habilidadesVacante(b.vacanteId)).map(h => h.nombre);
    const evaluacion = await this.ia.evaluarPreentrevista(
      { cargo: b.cargo, habilidades },
      todas.map(r => ({ orden: r.orden, pregunta: r.pregunta, respuesta: r.respuesta! })),
    );
    await this.repo.guardarEvaluacion(id, evaluacion);
    await this.repo.notificar(b.empresaUsuarioId, b.cargo, id);
    return this.repo.detalle(id, true);
  }

  private async acceso(usuario: UsuarioSesion, id: string) {
    const b = await this.repo.base(id);
    if (!b) throw new NotFoundException('La pre-entrevista no existe');
    const propia = usuario.rol === 'candidato' ? b.candidatoId === usuario.perfilId : b.empresaId === usuario.perfilId;
    if (!propia) throw new ForbiddenException('No tienes acceso a esta pre-entrevista');
    return b;
  }
}
