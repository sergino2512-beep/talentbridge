import { Module } from '@nestjs/common';
import { VacantesController } from '../controllers/vacantes.controller';
import { VacantesService } from '../services/vacantes.service';
import { VacantesRepository } from '../repositories/vacantes.repository';

@Module({
  controllers: [VacantesController],
  providers: [VacantesService, VacantesRepository],
  exports: [VacantesRepository],
})
export class VacantesModule {}
