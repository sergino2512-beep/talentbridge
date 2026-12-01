import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UsuarioSesion } from '../../common/sesion';
import { EVENTO_CURSO_COMPLETADO } from '../brechas/brechas.service';
import { EmpleabilidadRepository } from './empleabilidad.repository';

@Injectable()
export class EmpleabilidadService {
  constructor(private readonly repo: EmpleabilidadRepository) {}

  async consultar(usuario: UsuarioSesion) {
    let indice = await this.repo.ultimo(usuario.perfilId!);
    if (!indice) {
      await this.repo.calcular(usuario.perfilId!);
      indice = await this.repo.ultimo(usuario.perfilId!);
    }
    return { ...indice, fuente: await this.repo.fuente(), historial: await this.repo.historial(usuario.perfilId!) };
  }

  async recalcular(usuario: UsuarioSesion) {
    await this.repo.calcular(usuario.perfilId!);
    return this.consultar(usuario);
  }

  @OnEvent(EVENTO_CURSO_COMPLETADO, { async: true })
  async alCompletarCurso(evento: { candidatoId: string }) {
    await this.repo.calcular(evento.candidatoId);
  }
}
