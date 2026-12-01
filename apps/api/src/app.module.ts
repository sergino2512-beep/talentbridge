import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { DatabaseModule } from './database/database.module';
import { JwtGuard } from './common/guards/jwt.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { IaModule } from './ia/ia.module';
import { AuthModule } from './modules/auth/auth.module';
import { VacantesModule } from './modules/vacantes/vacantes.module';
import { PostulacionesModule } from './modules/postulaciones/postulaciones.module';
import { MatchModule } from './modules/match/match.module';
import { BrechasModule } from './modules/brechas/brechas.module';
import { EmpleabilidadModule } from './modules/empleabilidad/empleabilidad.module';
import { ReputacionModule } from './modules/reputacion/reputacion.module';
import { PreentrevistasModule } from './modules/preentrevistas/preentrevistas.module';
import { NotificacionesModule } from './modules/notificaciones/notificaciones.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    DatabaseModule,
    IaModule,
    AuthModule,
    VacantesModule,
    PostulacionesModule,
    MatchModule,
    BrechasModule,
    EmpleabilidadModule,
    ReputacionModule,
    PreentrevistasModule,
    NotificacionesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
