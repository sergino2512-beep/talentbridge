import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UsuarioSesion } from '../../common/sesion';
import { MatchRepository } from './match.repository';

@Injectable()
export class MatchService {
  constructor(private readonly repo: MatchRepository) {}

  recomendadas(usuario: UsuarioSesion, limite = 5) {
    return this.repo.recomendadas(usuario.perfilId!, Math.min(limite, 20));
  }

  async compatibilidad(usuario: UsuarioSesion, vacanteId: string) {
    const d = await this.repo.detalle(usuario.perfilId!, vacanteId);
    if (!d) throw new NotFoundException('La vacante no existe');
    return d;
  }

  async candidatosRecomendados(usuario: UsuarioSesion, vacanteId: string, limite = 10) {
    const v = await this.repo.empresaDeVacante(vacanteId);
    if (!v) throw new NotFoundException('La vacante no existe');
    if (v.empresaId !== usuario.perfilId) throw new ForbiddenException('La vacante no es tuya');
    return this.repo.candidatosRecomendados(vacanteId, Math.min(limite, 50));
  }
}
