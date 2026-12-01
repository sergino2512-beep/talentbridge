import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UsuarioSesion } from '../../common/sesion';
import { BuscarVacantesDto, CambiarEstadoVacanteDto, CrearVacanteDto } from './dto/vacantes.dto';
import { VacantesRepository } from './vacantes.repository';

@Injectable()
export class VacantesService {
  constructor(private readonly repo: VacantesRepository) {}

  buscar(filtros: BuscarVacantesDto, usuario?: UsuarioSesion) {
    return this.repo.buscar(filtros, usuario?.rol === 'candidato' ? usuario.perfilId : null);
  }

  async detalle(id: string) {
    const v = await this.repo.detalle(id);
    if (!v) throw new NotFoundException('La vacante no existe');
    return v;
  }

  crear(usuario: UsuarioSesion, dto: CrearVacanteDto) {
    if (dto.salarioMin !== undefined && dto.salarioMax !== undefined && dto.salarioMax < dto.salarioMin) {
      throw new BadRequestException('El salario máximo no puede ser menor al mínimo');
    }
    if (dto.modalidad !== 'remoto' && !dto.ciudadId) {
      throw new BadRequestException('La ciudad es obligatoria si la vacante no es remota');
    }
    if (!dto.salarioAConvenir && dto.salarioMin === undefined) {
      throw new BadRequestException('Indica el salario o marca "a convenir"');
    }
    return this.repo.crear(usuario.perfilId!, dto);
  }

  async cambiarEstado(usuario: UsuarioSesion, id: string, dto: CambiarEstadoVacanteDto) {
    const v = await this.detalle(id);
    if (v.empresaId !== usuario.perfilId) throw new ForbiddenException('Solo puedes modificar tus vacantes');
    if (['pendiente_aprobacion', 'rechazada'].includes(v.estado) && dto.estado === 'activa') {
      throw new BadRequestException('La vacante debe ser aprobada por el administrador');
    }
    if (dto.estado === 'activa' && dto.fechaLimite && new Date(dto.fechaLimite) <= new Date()) {
      throw new BadRequestException('La nueva fecha límite debe ser futura');
    }
    if (dto.estado === 'eliminada') {
      const { total } = (await this.repo.tienePostulaciones(id))!;
      if (total === 0) {
        await this.repo.eliminar(id);
        return { id, eliminada: true };
      }
    }
    return this.repo.cambiarEstado(id, dto.estado, dto.fechaLimite);
  }

  propias(usuario: UsuarioSesion, estado?: string) {
    return this.repo.propias(usuario.perfilId!, estado);
  }
}
