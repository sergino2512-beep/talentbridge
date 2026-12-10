# TalentBridge

Plataforma de empleo para Colombia que conecta candidatos y empresas: las empresas publican vacantes, los candidatos se postulan y ambos siguen el proceso por etapas.

Proyecto formativo ADSO · SENA (ficha 3410706) · Equipo: Sara Gonzales, Karol Aristizabal y Alejandro Pérez.

## Funciones

- Registro e inicio de sesión por rol (candidato, empresa, administrador).
- Perfil del candidato: hoja de vida, habilidades, experiencia y formación.
- Empresas: perfil, verificación y publicación de vacantes.
- Búsqueda de vacantes con filtros y favoritos.
- Postulaciones con seguimiento por estados e historial.
- Entrevistas, notificaciones y mensajes.
- Administración y reportes.

## Estructura

```
talentbridge/
├── backend/             API REST en NestJS, una carpeta por capa
│   └── src/
│       ├── controllers/     capa de presentación
│       ├── services/        capa de negocio
│       ├── repositories/    capa de persistencia
│       ├── dto/             validación de datos de entrada
│       ├── modules/         une las tres capas de cada módulo
│       ├── common/          guards, sesión y filtro de errores
│       └── database/        conexión a PostgreSQL
├── packages/shared/     Tipos y reglas compartidas (estados, transiciones)
├── database/            Scripts PostgreSQL numerados, modelo relacional (DBML y draw.io)
├── frontend-html/       Prototipo HTML: login, dashboard y módulo de vacantes y postulaciones
├── docs/                Diagramas C4 (draw.io) y backlog para Jira
└── .github/workflows/   Integración continua
```

## Base de datos

Ejecuta los scripts en orden en el editor SQL de Supabase (o en pgAdmin / psql):

| Script | Supabase | PostgreSQL local |
|---|---|---|
| `00_auth_local.sql` (simula el esquema `auth` de Supabase) | No | Sí |
| `01_esquema.sql` | Sí | Sí |
| `03_supabase.sql` (pg_cron y Realtime) | Sí | No |
| `04_datos.sql` (datos de prueba) | Sí | Sí |
| `05_crud.sql` y `06_consultas.sql` (prácticas) | Opcional | Opcional |
| `07_comentarios.sql` (diccionario dentro del motor) | Sí | Sí |

Usuarios de prueba (contraseña `Talent123*`): `admin@talentbridge.com`, `empresa@talentbridge.com`, `candidato@talentbridge.com`.

El modelo relacional está en `database/modelo_relacional.dbml`: pega el contenido en [dbdiagram.io](https://dbdiagram.io) para verlo y editarlo.

## API

Requisitos: Node.js 24 y pnpm 9.

```bash
pnpm install
pnpm --filter @talentbridge/shared build
cp backend/.env.example backend/.env
pnpm dev:api
```

- Documentación interactiva (Swagger): `http://localhost:3000/api/docs`
- Pruebas unitarias: `pnpm test`
- Prueba de humo de punta a punta: `bash backend/test/humo.sh`

Variables de entorno:

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Cadena de conexión de Supabase (Settings → Database) |
| `JWT_SECRET` | JWT secret de Supabase (Settings → API) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Si están, el login usa Supabase Auth; si no, valida contra `auth.users` local |

## Prototipo HTML

Abre `frontend-html/login.html` en el navegador (o con Live Server de VS Code) e ingresa con `candidato@talentbridge.com` / `Talent123*`.

## Forma de trabajo

- Ramas: `main` (entregas), `develop` (integración) y `feature/HU-xx-descripcion` por historia de usuario.
- Cada cambio entra por pull request revisado por otro integrante; la integración continua debe pasar.
- Mensajes de commit: `HU-32: postular a una vacante`.
