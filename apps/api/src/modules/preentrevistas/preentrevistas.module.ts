import { Module } from '@nestjs/common';
import { PreentrevistasController } from './preentrevistas.controller';
import { PreentrevistasService } from './preentrevistas.service';
import { PreentrevistasRepository } from './preentrevistas.repository';

@Module({
  controllers: [PreentrevistasController],
  providers: [PreentrevistasService, PreentrevistasRepository],
})
export class PreentrevistasModule {}
