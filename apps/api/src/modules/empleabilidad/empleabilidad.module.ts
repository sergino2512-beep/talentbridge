import { Module } from '@nestjs/common';
import { EmpleabilidadController } from './empleabilidad.controller';
import { EmpleabilidadService } from './empleabilidad.service';
import { EmpleabilidadRepository } from './empleabilidad.repository';

@Module({
  controllers: [EmpleabilidadController],
  providers: [EmpleabilidadService, EmpleabilidadRepository],
})
export class EmpleabilidadModule {}
