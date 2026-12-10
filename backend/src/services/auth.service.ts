import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as jwt from 'jsonwebtoken';
import { AuthRepository } from '../repositories/auth.repository';

@Injectable()
export class AuthService {
  private readonly supabase: SupabaseClient | null;

  constructor(private readonly repo: AuthRepository, private readonly config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL');
    const clave = config.get<string>('SUPABASE_ANON_KEY');
    this.supabase = url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
  }

  async login(correo: string, clave: string) {
    const cuenta = await this.repo.buscarPorCorreo(correo.trim().toLowerCase());
    if (!cuenta) throw new UnauthorizedException('Correo o contraseña incorrectos');
    if (['suspendida', 'eliminada'].includes(cuenta.estado)) throw new ForbiddenException('La cuenta no está activa');
    if (cuenta.bloqueado_hasta && cuenta.bloqueado_hasta > new Date()) {
      const minutos = Math.ceil((cuenta.bloqueado_hasta.getTime() - Date.now()) / 60000);
      throw new ForbiddenException(`Cuenta bloqueada temporalmente. Intenta en ${minutos} minuto(s)`);
    }

    const p = await this.repo.parametros();
    const sesion = await this.verificar(cuenta.id, cuenta.correo, clave, p.minutosSesion);
    if (!sesion) {
      const r = await this.repo.registrarFallo(cuenta.id, p.maxIntentos, p.minutosBloqueo);
      if (r?.bloqueado_hasta && r.bloqueado_hasta > new Date()) {
        throw new ForbiddenException(`Superaste ${p.maxIntentos} intentos. Cuenta bloqueada ${p.minutosBloqueo} minutos`);
      }
      throw new UnauthorizedException(`Correo o contraseña incorrectos. Te quedan ${p.maxIntentos - (r?.intentos_fallidos ?? 0)} intento(s)`);
    }

    await this.repo.registrarExito(cuenta.id);
    return { ...sesion, usuario: await this.repo.perfil(cuenta.id) };
  }

  perfil(id: string) {
    return this.repo.perfil(id);
  }

  private async verificar(id: string, correo: string, clave: string, minutos: number) {
    if (this.supabase) {
      const { data, error } = await this.supabase.auth.signInWithPassword({ email: correo, password: clave });
      if (error || !data.session) return null;
      return { accessToken: data.session.access_token, refreshToken: data.session.refresh_token, expiraEn: data.session.expires_in };
    }
    if (!(await this.repo.claveLocalValida(id, clave))) return null;
    const accessToken = jwt.sign({ sub: id, role: 'authenticated' }, this.config.getOrThrow<string>('JWT_SECRET'), { expiresIn: minutos * 60 });
    return { accessToken, refreshToken: null, expiraEn: minutos * 60 };
  }
}
