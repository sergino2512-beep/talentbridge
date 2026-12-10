import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DatabaseService } from '../../database/database.service';
import { UsuarioSesion } from '../../common/sesion';
import { PostulacionesRepository } from './postulaciones.repository';
import { EVENTO_ESTADO_CAMBIADO, PostulacionesService } from './postulaciones.service';

const empresa: UsuarioSesion = { id: 'u-emp', correo: 'e@x.co', rol: 'empresa', perfilId: 'emp-1' };
const candidato: UsuarioSesion = { id: 'u-cand', correo: 'c@x.co', rol: 'candidato', perfilId: 'cand-1' };

const postulacion = (estado: string) => ({
  id: 'p-1', estado, candidatoId: 'cand-1', vacanteId: 'v-1', empresaId: 'emp-1', cargo: 'Dev', candidatoUsuarioId: 'u-cand', empresaUsuarioId: 'u-emp',
});

describe('PostulacionesService', () => {
  let repo: jest.Mocked<PostulacionesRepository>;
  let eventos: { emit: jest.Mock };
  let servicio: PostulacionesService;

  beforeEach(() => {
    repo = {
      obtener: jest.fn(),
      cambiarEstado: jest.fn().mockResolvedValue(undefined),
      cancelarOtrasActivas: jest.fn().mockResolvedValue(['p-2', 'p-3']),
      bloquearCandidato: jest.fn().mockResolvedValue(undefined),
      diasBloqueo: jest.fn().mockResolvedValue(30),
      candidato: jest.fn().mockResolvedValue({ bloqueado_postulaciones_hasta: null }),
      vacanteParaPostular: jest.fn(),
      crear: jest.fn(),
    } as unknown as jest.Mocked<PostulacionesRepository>;
    const db = { transaccion: (fn: (cx: unknown) => unknown) => fn({}) } as unknown as DatabaseService;
    eventos = { emit: jest.fn() };
    servicio = new PostulacionesService(repo, db, eventos as unknown as EventEmitter2);
  });

  it('rechaza transiciones que se saltan etapas', async () => {
    repo.obtener.mockResolvedValue(postulacion('recibida') as never);
    await expect(servicio.cambiarEstado(empresa, 'p-1', 'seleccionado')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('exige motivo al rechazar', async () => {
    repo.obtener.mockResolvedValue(postulacion('en_revision') as never);
    await expect(servicio.cambiarEstado(empresa, 'p-1', 'rechazado')).rejects.toThrow('motivo');
  });

  it('no deja a otra empresa cambiar el estado', async () => {
    repo.obtener.mockResolvedValue({ ...postulacion('recibida'), empresaId: 'otra' } as never);
    await expect(servicio.cambiarEstado(empresa, 'p-1', 'en_revision')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('al seleccionar cancela las demás postulaciones activas y emite el evento', async () => {
    repo.obtener.mockResolvedValue(postulacion('entrevista') as never);
    const r = await servicio.cambiarEstado(empresa, 'p-1', 'seleccionado');
    expect(r.otrasCanceladas).toBe(2);
    expect(repo.cancelarOtrasActivas).toHaveBeenCalledWith('cand-1', 'p-1', 'u-emp', {});
    expect(eventos.emit).toHaveBeenCalledWith(EVENTO_ESTADO_CAMBIADO, expect.objectContaining({ estado: 'seleccionado' }));
  });

  it('cancelar desde en_revision no penaliza', async () => {
    repo.obtener.mockResolvedValue(postulacion('en_revision') as never);
    const r = await servicio.cancelar(candidato, 'p-1');
    expect(r.bloqueadoHasta).toBeNull();
    expect(repo.bloquearCandidato).not.toHaveBeenCalled();
  });

  it('cancelar desde entrevista bloquea 30 días', async () => {
    repo.obtener.mockResolvedValue(postulacion('entrevista') as never);
    const r = await servicio.cancelar(candidato, 'p-1');
    expect(repo.bloquearCandidato).toHaveBeenCalledWith('cand-1', 30, {});
    expect(r.bloqueadoHasta).toBeInstanceOf(Date);
  });

  it('no permite postularse a un candidato bloqueado', async () => {
    repo.candidato.mockResolvedValue({ bloqueado_postulaciones_hasta: new Date(Date.now() + 86_400_000) });
    await expect(servicio.postular(candidato, 'v-1')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('no permite postularse si la vacante llegó al cupo', async () => {
    repo.vacanteParaPostular.mockResolvedValue({ estado: 'activa', vencida: false, cupo: 2, postulados: 2 });
    await expect(servicio.postular(candidato, 'v-1')).rejects.toThrow('cupo');
  });
});
