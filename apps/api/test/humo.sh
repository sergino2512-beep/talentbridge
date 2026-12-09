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

echo "3. Búsqueda de vacantes"
curl -s "$API/vacantes?q=datos" | j 'len(d), [v["cargo"] for v in d]'
curl -s "$API/vacantes?orden=salario" | j '[v["cargo"] for v in d]'

echo "4. Postularse (y duplicado)"
V7=33333333-0000-0000-0000-000000000007
PID=$(curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TC" | j 'd["id"]')
echo "postulación $PID"
curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TC" | j 'd["estado"], d["mensaje"]'

echo "5. Mis postulaciones"
curl -s "$API/candidatos/me/postulaciones" -H "authorization: Bearer $TC" | j '[(p["cargo"], p["estado"]) for p in d]'

echo "6. Empresa: postulados y cambio de estado inválido/válido"
curl -s "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TE" | j '[(p["candidato"], p["aniosExperiencia"]) for p in d]'
curl -s -X PATCH "$API/postulaciones/$PID/estado" -H "authorization: Bearer $TE" -H 'content-type: application/json' -d '{"estado":"seleccionado"}' | j 'd["mensaje"]'
curl -s -X PATCH "$API/postulaciones/$PID/estado" -H "authorization: Bearer $TE" -H 'content-type: application/json' -d '{"estado":"en_revision"}' | j 'd'

echo "7. Seguridad: rol incorrecto y sin token"
curl -s -X POST "$API/vacantes/$V7/postulaciones" -H "authorization: Bearer $TE" | j 'd["estado"], d["mensaje"]'
curl -s "$API/candidatos/me/postulaciones" | j 'd["estado"], d["mensaje"]'

echo "8. Cancelar en etapa avanzada bloquea 30 días"
P1=44444444-0000-0000-0000-000000000001
curl -s -X PATCH "$API/postulaciones/$P1/cancelar" -H "authorization: Bearer $TC" | j 'd["estado"], d["bloqueadoHasta"]'
curl -s -X POST "$API/vacantes/33333333-0000-0000-0000-000000000002/postulaciones" -H "authorization: Bearer $TC" | j 'd["mensaje"]'

echo "9. Notificaciones de la empresa"
curl -s "$API/notificaciones?sinLeer=true" -H "authorization: Bearer $TE" | j '[n["titulo"] for n in d]'
