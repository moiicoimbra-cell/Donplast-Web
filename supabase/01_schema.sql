create table if not exists perfiles(id uuid primary key references auth.users on delete cascade, email text, nombre text, rol text not null default 'vendedor' check (rol in ('admin','vendedor','almacen')));
create table if not exists productos(id uuid primary key default gen_random_uuid(), nombre text not null, categoria text default 'Sillas', descripcion text default '', precio numeric(10,2) default 0, stock int default 0, imagen_url text default '', activo boolean default true, creado timestamptz default now());
create table if not exists ajustes(id int primary key default 1 check(id=1), nombre text default 'DONPLAST', whatsapp text default '', banner text default 'Sillas plásticas resistentes para tu hogar, evento o negocio', moneda text default 'Bs');
insert into ajustes(id) values(1) on conflict do nothing;
create or replace function rol_actual() returns text language sql security definer stable as $$ select rol from perfiles where id=auth.uid() $$;
alter table perfiles enable row level security; alter table productos enable row level security; alter table ajustes enable row level security;
create policy "perfil propio o admin" on perfiles for select using (id=auth.uid() or rol_actual()='admin');
create policy "admin gestiona perfiles" on perfiles for all using (rol_actual()='admin') with check (rol_actual()='admin');
create policy "publico ve activos" on productos for select using (activo or rol_actual() is not null);
create policy "admin y almacen editan" on productos for all using (rol_actual() in ('admin','almacen')) with check (rol_actual() in ('admin','almacen'));
create policy "todos ven ajustes" on ajustes for select using (true);
create policy "admin edita ajustes" on ajustes for update using (rol_actual()='admin');
insert into productos(nombre,categoria,descripcion,precio,stock,imagen_url) values
('Silla plástica blanca','Sillas','Apilable, resistente al sol. Ideal para eventos.',45,200,'/sillas/blanca.svg'),
('Silla plástica negra','Sillas','Apilable, soporta hasta 150 kg.',48,120,'/sillas/negra.svg'),
('Silla plástica roja','Sillas','Color vivo, apta para interior y exterior.',48,80,'/sillas/roja.svg'),
('Silla plástica azul','Sillas','Respaldo con ranuras, fácil de limpiar.',48,80,'/sillas/azul.svg');
