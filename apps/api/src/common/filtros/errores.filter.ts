import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

const ERRORES_PG: Record<string, [number, string]> = {
  '23505': [HttpStatus.CONFLICT, 'El registro ya existe'],
  '23503': [HttpStatus.BAD_REQUEST, 'Hace referencia a un registro que no existe'],
  '23514': [HttpStatus.BAD_REQUEST, 'Los datos no cumplen las reglas del sistema'],
  '23502': [HttpStatus.BAD_REQUEST, 'Falta un dato obligatorio'],
  '22P02': [HttpStatus.BAD_REQUEST, 'Formato de dato inválido'],
  P0001: [HttpStatus.BAD_REQUEST, ''],
};

@Catch()
export class FiltroErrores implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (error instanceof HttpException) {
      const cuerpo = error.getResponse();
      const mensaje = typeof cuerpo === 'string' ? cuerpo : (cuerpo as { message: string | string[] }).message;
      res.status(error.getStatus()).json({ estado: error.getStatus(), mensaje });
      return;
    }

    const codigo = (error as { code?: string }).code;
    if (codigo && ERRORES_PG[codigo]) {
      const [estado, texto] = ERRORES_PG[codigo];
      res.status(estado).json({ estado, mensaje: texto || (error as Error).message });
      return;
    }

    this.logger.error(error);
    res.status(500).json({ estado: 500, mensaje: 'Ocurrió un error inesperado. Intenta de nuevo.' });
  }
}
