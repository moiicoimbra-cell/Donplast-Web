-- 1) Antes: Supabase > Authentication > Users > Add user > Create new user (marca "Auto Confirm User").
-- 2) Cambia SOLO el correo de la línea "where" y ejecuta todo.
insert into public.perfiles(id, email, nombre, rol)
select id, email, 'Administrador', 'admin' from auth.users
where lower(email) = lower('TU_CORREO@ejemplo.com')
on conflict (id) do update set rol = 'admin', email = excluded.email;

-- Resultado: tu correo debe aparecer con rol "admin"
select email, nombre, rol from public.perfiles order by rol;
