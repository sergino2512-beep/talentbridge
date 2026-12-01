import { Module } from '@nestjs/common';
import { VacantesController } from './vacantes.controller';
import { VacantesService } from './vacantes.service';
import { VacantesRepository } from './vacantes.repository';

@Module({
  controllers: [VacantesController],
  providers: [VacantesService, VacantesRepository],
  exports: [VacantesRepository],
})
export class VacantesModule {}
