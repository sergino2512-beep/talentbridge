import { Injectable, NotFoundException } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EVENTO_ESTADO_CAMBIADO, EVENTO_POSTULACION_CREADA, EventoEstado } from '../postulaciones/postulaciones.service';
import { NotificacionesRepository } from './notificaciones.repository';

const TIPOS: Record<string, [string, string]> = {
  en_revision: ['cambio_estado', 'Tu postulación está en revisión'],
  preseleccionado: ['preseleccion', '¡Fuiste preseleccionado!'],
  entrevista: ['entrevista', 'Pasaste a entrevista'],
  seleccionado: ['seleccion', '¡Fuiste seleccionado!'],
  rechazado: ['rechazo', 'Resultado de tu postulación'],
};

@Injectable()
export class NotificacionesService {
  constructor(private readonly repo: NotificacionesRepository) {}

  listar(usuarioId: string, soloSinLeer: boolean) {
    return this.repo.listar(usuarioId, soloSinLeer);
  }

  async marcarLeida(usuarioId: string, id: string) {
    const r = await this.repo.marcarLeida(usuarioId, id);
    if (!r) throw new NotFoundException('La notificación no existe');
    return r;
  }

  @OnEvent(EVENTO_POSTULACION_CREADA, { async: true })
  async alPostular(e: { postulacionId: string }) {
    const d = await this.repo.datosPostulacion(e.postulacionId);
    if (d) await this.repo.crear(d.empresaUsuarioId, 'nueva_postulacion', 'Nueva postulación', `${d.candidato} se postuló a ${d.cargo}`, 'postulacion', e.postulacionId);
  }

  @OnEvent(EVENTO_ESTADO_CAMBIADO, { async: true })
  async alCambiarEstado(e: EventoEstado) {
    if (e.estado === 'cancelada') {
      await this.repo.crear(e.empresaUsuarioId, 'cambio_estado', 'Postulación cancelada', `Un candidato canceló su postulación a ${e.cargo}`, 'postulacion', e.postulacionId);
      return;
    }
    const [tipo, titulo] = TIPOS[e.estado] ?? ['cambio_estado', 'Tu postulación cambió de estado'];
    const mensaje = e.observacion ? `${e.cargo}: ${e.observacion}` : e.cargo;
    await this.repo.crear(e.candidatoUsuarioId, tipo, titulo, mensaje, 'postulacion', e.postulacionId);
  }
}
