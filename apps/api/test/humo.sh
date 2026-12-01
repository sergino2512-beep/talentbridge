#!/usr/bin/env bash
set -euo pipefail
API="${API:-http://localhost:3000/api/v1}"
j() { python3 -c "import sys,json; d=json.load(sys.stdin); print($1)"; }

echo "1. Login con clave errada"
curl -s -X POST "$API/auth/login" -H 'content-type: application/json' -d '{"correo":"candidato@talentbridge.com","clave":"Incorrecta1"}' | j 'd["mensaje"]'

echo "2. Login candidato y empresa"
TC=$(curl -s -X POST "$API/auth/login" -H 'content-type: application/json' -d '{"correo":"candidato@talentbridge.com","clave":"Talent123*"}' | j 'd["accessToken"]')
TE=$(curl -s -X POST "$API/auth/login" -H 'content-type: application/json' -d '{"correo":"empresa@talentbridge.com","clave":"Talent123*"}' | j 'd["accessToken"]')
curl -s "$API/auth/me" -H "authorization: Bearer $TC" | j 'd["nombre"], d["rol"]'

echo "3. Búsqueda pública y con compatibilidad"
curl -s "$API/vacantes?q=datos" | j 'len(d), [v["cargo"] for v in d]'
curl -s "$API/vacantes?orden=compatibilidad" -H "authorization: Bearer $TC" | j '[(v["cargo"], float(v["compatibilidad"])) for v in d]'

echo "4. Recomendaciones y brechas"
curl -s "$API/candidatos/me/recomendaciones" -H "authorization: Bearer $TC" | j '[(v["cargo"], float(v["compatibilidad"])) for v in d]'
V7=33333333-0000-0000-0000-000000000007
curl -s "$API/vacantes/$V7/brechas" -H "authorization: Bearer $TC" | j '[(b["habilidad"], b["curso"]) for b in d]'
curl -s -X POST "$API/candidatos/me/ruta" -H "authorization: Bearer $TC" -H 'content-type: application/json' -d "{\"vacanteId\":\"$V7\"}" | j 'd["agregados"]'

echo "5. Completar curso Node.js/NestJS y ver compatibilidad"
curl -s -X PATCH "$API/candidatos/me/ruta/11" -H "authorization: Bearer $TC" -H 'content-type: application/json' -d '{"estado":"completado"}' | j 'd'
curl -s "$API/vacantes/$V7/compatibilidad" -H "authorization: Bearer $TC" | j 'float(d["compatibilidad"])'

echo "6. Postularse (y duplicado)"
PID=$(curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TC" | j 'd["id"]')
echo "postulación $PID"
curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TC" | j 'd["estado"], d["mensaje"]'

echo "7. Empresa: postulados ordenados y cambio de estado inválido/válido"
curl -s "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TE" | j '[(p["candidato"], float(p["compatibilidad"])) for p in d]'
curl -s -X PATCH "$API/postulaciones/$PID/estado" -H "authorization: Bearer $TE" -H 'content-type: application/json' -d '{"estado":"seleccionado"}' | j 'd["mensaje"]'
curl -s -X PATCH "$API/postulaciones/$PID/estado" -H "authorization: Bearer $TE" -H 'content-type: application/json' -d '{"estado":"en_revision"}' | j 'd'

echo "8. Pre-entrevista con IA"
PE=$(curl -s -X POST "$API/postulaciones/$PID/preentrevista" -H "authorization: Bearer $TE" -H 'content-type: application/json' -d '{"cantidad":3}' | j 'd["id"]')
R='[{"orden":1,"respuesta":"En mi proyecto del SENA, TalentBridge, construí la API con NestJS y PostgreSQL; por ejemplo hice el módulo de postulaciones con transacciones."},{"orden":2,"respuesta":"Cuando tengo dos entregas priorizo por impacto y aviso a tiempo al equipo si algo se retrasa."},{"orden":3,"respuesta":"Uso React con hooks y Git con ramas por funcionalidad y pull requests revisados."}]'
curl -s -X PUT "$API/preentrevistas/$PE/respuestas" -H "authorization: Bearer $TC" -H 'content-type: application/json' -d "{\"respuestas\":$R,\"finalizar\":true}" | j 'd["estado"], d["puntaje"], d["resumen"]'

echo "9. Índice de empleabilidad"
curl -s -X POST "$API/candidatos/me/empleabilidad/recalcular" -H "authorization: Bearer $TC" | j 'd["puntaje"], d["diasEstimados"], len(d["historial"])'

echo "10. Reputación y calificación"
curl -s "$API/empresas/22222222-0000-0000-0000-000000000002/reputacion" | j 'd["sello"], d["calificacionPromedio"]'
curl -s -X POST "$API/postulaciones/$PID/calificacion" -H "authorization: Bearer $TC" -H 'content-type: application/json' -d '{"comunicacion":5,"trato":5,"cumplimiento":5,"recibioRetroalimentacion":true}' | j 'd["mensaje"]'

echo "11. Seguridad: rol incorrecto y sin token"
curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TE" | j 'd["estado"], d["mensaje"]'
curl -s "$API/candidatos/me/ruta" | j 'd["estado"], d["mensaje"]'

echo "12. Cancelar en etapa avanzada bloquea 30 días"
P1=44444444-0000-0000-0000-000000000001
curl -s -X PATCH "$API/postulaciones/$P1/cancelar" -H "authorization: Bearer $TC" | j 'd["estado"], d["bloqueadoHasta"]'
curl -s -X POST "$API/vacantes/33333333-0000-0000-0000-000000000002/postulaciones" -H "authorization: Bearer $TC" | j 'd["mensaje"]'

echo "13. Notificaciones de la empresa"
curl -s "$API/notificaciones?sinLeer=true" -H "authorization: Bearer $TE" | j '[n["titulo"] for n in d]'
