import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EstadoCurso } from '@talentbridge/shared';
import { UsuarioSesion } from '../../common/sesion';
import { BrechasRepository } from './brechas.repository';

export const EVENTO_CURSO_COMPLETADO = 'curso.completado';

@Injectable()
export class BrechasService {
  constructor(private readonly repo: BrechasRepository, private readonly eventos: EventEmitter2) {}

  brechas(usuario: UsuarioSesion, vacanteId: string) {
    return this.repo.brechas(usuario.perfilId!, vacanteId);
  }

  async sugerirRuta(usuario: UsuarioSesion, vacanteId: string) {
    const agregados = await this.repo.sugerirRuta(usuario.perfilId!, vacanteId);
    return { agregados, ruta: await this.repo.ruta(usuario.perfilId!) };
  }

  ruta(usuario: UsuarioSesion) {
    return this.repo.ruta(usuario.perfilId!);
  }

  async actualizar(usuario: UsuarioSesion, cursoId: number, estado: EstadoCurso, progreso?: number, certificadoUrl?: string) {
    const valor = estado === 'completado' ? 100 : estado === 'sugerido' ? 0 : progreso ?? 0;
    if (estado !== 'completado' && valor >= 100) throw new BadRequestException('Para llegar al 100 % marca el curso como completado');
    const r = await this.repo.actualizarCurso(usuario.perfilId!, cursoId, estado, valor, certificadoUrl);
    if (!r) throw new NotFoundException('El curso no está en tu ruta');
    if (estado === 'completado') this.eventos.emit(EVENTO_CURSO_COMPLETADO, { candidatoId: usuario.perfilId });
    return r;
  }
}
