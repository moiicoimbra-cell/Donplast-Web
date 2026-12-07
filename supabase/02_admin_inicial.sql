-- Cambie el correo por el de su usuario creado en Authentication > Users
insert into perfiles(id,email,nombre,rol) select id,email,'Administrador','admin' from auth.users where email='TU_CORREO@ejemplo.com'
on conflict (id) do update set rol='admin';
