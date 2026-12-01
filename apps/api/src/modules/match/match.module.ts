import { Module } from '@nestjs/common';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { MatchRepository } from './match.repository';

@Module({
  controllers: [MatchController],
  providers: [MatchService, MatchRepository],
})
export class MatchModule {}
