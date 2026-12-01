# TalentBridge

Plataforma de empleo para Colombia que conecta candidatos y empresas, y además le muestra al candidato **qué le falta para conseguir el empleo y cómo conseguirlo gratis**.

Proyecto formativo ADSO · SENA (ficha 3410706) · Equipo: Sara Gonzales, Karol Aristizabal, Felipe Rodriguez y Alejandro Pérez.

## Funciones diferenciales

| Función | Qué hace | Dónde vive |
|---|---|---|
| Match con IA | Compatibilidad 0-100 (70 % habilidades, 20 % experiencia, 10 % modalidad) y recomendaciones | `fn_calcular_compatibilidad`, módulo `match` |
| Ruta para cerrar brechas | Por cada habilidad que falta sugiere un curso gratuito del SENA; al completarlo la suma al perfil y recalcula la compatibilidad | `fn_brechas`, `fn_sugerir_ruta`, trigger `tg_curso_completado`, módulo `brechas` |
| Índice de empleabilidad | Puntaje 0-100 por factores y días estimados para conseguir empleo, con recomendaciones | `fn_calcular_empleabilidad`, módulo `empleabilidad` |
| Reputación de empresas | Tasa y tiempo de respuesta, calificaciones de candidatos y sello "Responde rápido" / "Suele no responder" | vista `v_reputacion_empresa`, módulo `reputacion` |
| Pre-entrevista con IA | Preguntas según la vacante, evaluación y resumen para la empresa | `fn_crear_preentrevista`, módulo `preentrevistas`, `IaClient` |

## Estructura

```
talentbridge/
├── apps/api/            API REST en NestJS (capas Controller → Service → Repository)
├── packages/shared/     Tipos y reglas compartidas (estados, transiciones)
├── database/            Scripts PostgreSQL numerados, modelo DBML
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
| `02_diferenciales.sql` | Sí | Sí |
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
cp apps/api/.env.example apps/api/.env
pnpm dev:api
```

- Documentación interactiva (Swagger): `http://localhost:3000/api/docs`
- Pruebas unitarias: `pnpm test`
- Prueba de humo de punta a punta: `bash apps/api/test/humo.sh`

Variables de entorno:

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Cadena de conexión de Supabase (Settings → Database) |
| `JWT_SECRET` | JWT secret de Supabase (Settings → API) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Si están, el login usa Supabase Auth; si no, valida contra `auth.users` local |
| `IA_API_KEY`, `IA_MODELO` | Si están, la pre-entrevista se evalúa con IA; si no, con el evaluador local |

## Prototipo HTML

Abre `frontend-html/login.html` en el navegador (o con Live Server de VS Code) e ingresa con `candidato@talentbridge.com` / `Talent123*`.

## Forma de trabajo

- Ramas: `main` (entregas), `develop` (integración) y `feature/HU-xx-descripcion` por historia de usuario.
- Cada cambio entra por pull request revisado por otro integrante; la integración continua debe pasar.
- Mensajes de commit: `HU-32: postular a una vacante`.
