import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UsuarioSesion } from '../../common/sesion';
import { ReputacionRepository } from './reputacion.repository';
import { CalificarDto } from './calificar.dto';

@Injectable()
export class ReputacionService {
  constructor(private readonly repo: ReputacionRepository) {}

  async consultar(empresaId: string) {
    const r = await this.repo.resumen(empresaId);
    if (!r) throw new NotFoundException('La empresa no existe');
    return { ...r, comentarios: await this.repo.comentarios(empresaId) };
  }

  async calificar(usuario: UsuarioSesion, postulacionId: string, dto: CalificarDto) {
    const p = await this.repo.postulacion(postulacionId);
    if (!p) throw new NotFoundException('La postulación no existe');
    if (p.candidatoId !== usuario.perfilId) throw new ForbiddenException('Solo calificas tus propios procesos');
    return this.repo.crear({
      postulacionId, candidatoId: p.candidatoId, empresaId: p.empresaId,
      comunicacion: dto.comunicacion, trato: dto.trato, cumplimiento: dto.cumplimiento,
      retroalimentacion: dto.recibioRetroalimentacion, comentario: dto.comentario, anonima: dto.anonima ?? true,
    });
  }
}
