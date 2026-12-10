# Backend de TalentBridge

API REST en NestJS organizada en tres capas. Cada capa es una carpeta y una petición siempre baja en este orden, sin saltarse ninguna:

```
controllers  →  services  →  repositories  →  PostgreSQL
(presentación)  (negocio)     (persistencia)
```

| Carpeta | Capa | Qué hace |
| --- | --- | --- |
| `src/controllers` | Presentación | Recibe la petición HTTP, valida los datos con los DTO y responde JSON |
| `src/services` | Negocio | Aplica las reglas: postulación repetida, transiciones de estado, bloqueo de 30 días |
| `src/repositories` | Persistencia | Única capa que habla con la base de datos, con SQL parametrizado |
| `src/dto` | Presentación | Forma y validación de los datos que entran a la API |
| `src/modules` | Configuración | Une el controller, el service y el repository de cada módulo |
| `src/common` | Transversal | Guards de token y rol, sesión y filtro de errores |
| `src/database` | Infraestructura | Pool de conexiones de PostgreSQL y transacciones |

Módulos: auth, vacantes, postulaciones y notificaciones.

```
pnpm install
pnpm --filter @talentbridge/shared build
cp backend/.env.example backend/.env
pnpm dev:api
```

Swagger: http://localhost:3000/api/docs
