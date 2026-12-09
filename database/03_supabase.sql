create extension if not exists pg_cron;
select cron.schedule('cerrar-vacantes-vencidas', '0 5 * * *', 'select fn_cerrar_vacantes_vencidas()');
select cron.schedule('alertar-favoritos', '0 13 * * *', 'select fn_alertar_favoritos_por_vencer(2)');
alter publication supabase_realtime add table notificaciones, mensajes;
