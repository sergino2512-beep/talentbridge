import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IaClient } from './ia.client';
import { ClaudeClient } from './claude.client';
import { EvaluadorLocal } from './evaluador-local';

@Global()
@Module({
  providers: [
    {
      provide: IaClient,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const clave = config.get<string>('IA_API_KEY');
        return clave ? new ClaudeClient(clave, config.get<string>('IA_MODELO') ?? 'claude-haiku-5-5') : new EvaluadorLocal();
      },
    },
  ],
  exports: [IaClient],
})
export class IaModule {}
