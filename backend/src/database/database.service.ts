import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolClient, QueryResultRow } from 'pg';

export type Ejecutor = Pick<PoolClient, 'query'>;

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor(config: ConfigService) {
    const ssl = config.get<string>('DATABASE_SSL') === 'true';
    this.pool = new Pool({
      connectionString: config.get<string>('DATABASE_URL'),
      ssl: ssl ? { rejectUnauthorized: false } : undefined,
      max: 10,
    });
  }

  async consultar<T extends QueryResultRow>(sql: string, params: unknown[] = [], ejecutor?: Ejecutor): Promise<T[]> {
    const r = await (ejecutor ?? this.pool).query<T>(sql, params);
    return r.rows;
  }

  async uno<T extends QueryResultRow>(sql: string, params: unknown[] = [], ejecutor?: Ejecutor): Promise<T | null> {
    const filas = await this.consultar<T>(sql, params, ejecutor);
    return filas[0] ?? null;
  }

  async transaccion<T>(trabajo: (cliente: PoolClient) => Promise<T>): Promise<T> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('begin');
      const resultado = await trabajo(cliente);
      await cliente.query('commit');
      return resultado;
    } catch (e) {
      await cliente.query('rollback');
      throw e;
    } finally {
      cliente.release();
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
