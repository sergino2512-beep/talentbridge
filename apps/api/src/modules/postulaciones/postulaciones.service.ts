import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ESTADOS_FINALES, EstadoPostulacion, TRANSICIONES_EMPRESA } from '@talentbridge/shared';
import { DatabaseService } from '../../database/database.service';
import { UsuarioSesion } from '../../common/sesion';
import { PostulacionesRepository } from './postulaciones.repository';

export const EVENTO_POSTULACION_CREADA = 'postulacion.creada';
export const EVENTO_ESTADO_CAMBIADO = 'postulacion.estado_cambiado';

export interface EventoEstado {
  postulacionId: string;
  cargo: string;
  estado: EstadoPostulacion;
  candidatoUsuarioId: string;
  empresaUsuarioId: string;
  observacion: string | null;
}

@Injectable()
export class PostulacionesService {
  constructor(
    private readonly repo: PostulacionesRepository,
    private readonly db: DatabaseService,
    private readonly eventos: EventEmitter2,
  ) {}

  async postular(usuario: UsuarioSesion, vacanteId: string) {
    const candidato = await this.repo.candidato(usuario.perfilId!);
    if (candidato?.bloqueado_postulaciones_hasta && candidato.bloqueado_postulaciones_hasta > new Date()) {
      throw new ForbiddenException(`No puedes postularte hasta el ${candidato.bloqueado_postulaciones_hasta.toLocaleDateString('es-CO')}`);
    }
    const v = await this.repo.vacanteParaPostular(vacanteId);
    if (!v) throw new NotFoundException('La vacante no existe');
    if (v.estado !== 'activa' || v.vencida) throw new BadRequestException('La vacante ya no recibe postulaciones');
    if (v.cupo !== null && v.postulados >= v.cupo) throw new BadRequestException('La vacante alcanzó su cupo máximo de postulaciones');

    const p = await this.repo.crear(usuario.perfilId!, vacanteId);
    this.eventos.emit(EVENTO_POSTULACION_CREADA, { postulacionId: p!.id });
    return { ...p, compatibilidad: Number(p!.compatibilidad) };
  }

  mias(usuario: UsuarioSesion) {
    return this.repo.delCandidato(usuario.perfilId!);
  }

  async cancelar(usuario: UsuarioSesion, id: string) {
    const p = await this.repo.obtener(id);
    if (!p) throw new NotFoundException('La postulación no existe');
    if (p.candidatoId !== usuario.perfilId) throw new ForbiddenException('Solo puedes cancelar tus postulaciones');
    if (ESTADOS_FINALES.includes(p.estado)) throw new BadRequestException('La postulación ya terminó');

    const penaliza = ['preseleccionado', 'entrevista'].includes(p.estado);
    const dias = penaliza ? await this.repo.diasBloqueo() : 0;
    await this.db.transaccion(async cx => {
      await this.repo.cambiarEstado(id, p.estado, 'cancelada', usuario.id, 'Cancelada por el candidato', cx);
      if (penaliza) await this.repo.bloquearCandidato(p.candidatoId, dias, cx);
    });
    this.emitir(p, 'cancelada', null);
    return {
      id,
      estado: 'cancelada',
      bloqueadoHasta: penaliza ? new Date(Date.now() + dias * 86_400_000) : null,
    };
  }

  async cambiarEstado(usuario: UsuarioSesion, id: string, nuevo: EstadoPostulacion, observacion?: string) {
    const p = await this.repo.obtener(id);
    if (!p) throw new NotFoundException('La postulación no existe');
    if (p.empresaId !== usuario.perfilId) throw new ForbiddenException('La postulación no es de tus vacantes');
    if (!TRANSICIONES_EMPRESA[p.estado].includes(nuevo)) {
      throw new BadRequestException(`No se puede pasar de ${p.estado} a ${nuevo}`);
    }
    if (nuevo === 'rechazado' && !observacion) throw new BadRequestException('Indica el motivo del rechazo');

    const canceladas = await this.db.transaccion(async cx => {
      await this.repo.cambiarEstado(id, p.estado, nuevo, usuario.id, observacion ?? null, cx);
      return nuevo === 'seleccionado' ? this.repo.cancelarOtrasActivas(p.candidatoId, id, usuario.id, cx) : [];
    });
    this.emitir(p, nuevo, observacion ?? null);
    return { id, estado: nuevo, otrasCanceladas: canceladas.length };
  }

  async deVacante(usuario: UsuarioSesion, vacanteId: string, estado?: string) {
    const v = await this.repo.empresaDeVacante(vacanteId);
    if (!v) throw new NotFoundException('La vacante no existe');
    if (v.empresaId !== usuario.perfilId) throw new ForbiddenException('La vacante no es tuya');
    return this.repo.deVacante(vacanteId, estado);
  }

  private emitir(p: { id: string; cargo: string; candidatoUsuarioId: string; empresaUsuarioId: string }, estado: EstadoPostulacion, observacion: string | null) {
    const evento: EventoEstado = {
      postulacionId: p.id, cargo: p.cargo, estado, candidatoUsuarioId: p.candidatoUsuarioId, empresaUsuarioId: p.empresaUsuarioId, observacion,
    };
    this.eventos.emit(EVENTO_ESTADO_CAMBIADO, evento);
  }
}
