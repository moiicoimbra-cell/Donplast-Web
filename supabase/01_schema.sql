create table if not exists perfiles(id uuid primary key references auth.users on delete cascade, email text, nombre text, rol text not null default 'vendedor' check (rol in ('admin','vendedor','almacen')));
create table if not exists productos(id uuid primary key default gen_random_uuid(), nombre text not null, categoria text default 'Sillas', descripcion text default '', precio numeric(10,2) default 0, stock int default 0, imagen_url text default '', activo boolean default true, creado timestamptz default now());
alter table productos add column if not exists precio_mayor numeric(10,2) default 0;
alter table productos add column if not exists min_mayor int default 12;
alter table productos add column if not exists destacado boolean default false;
create table if not exists ajustes(id int primary key default 1 check(id=1), nombre text default 'DONPLAST', whatsapp text default '', banner text default 'Sillas, mesas, baldes y tanques de plástico al por mayor y menor.', moneda text default 'Bs');
alter table ajustes add column if not exists direccion text default '';
alter table ajustes add column if not exists horario text default '';
insert into ajustes(id) values(1) on conflict do nothing;
create or replace function rol_actual() returns text language sql security definer stable as $$ select rol from perfiles where id=auth.uid() $$;
alter table perfiles enable row level security; alter table productos enable row level security; alter table ajustes enable row level security;
drop policy if exists "perfil propio o admin" on perfiles; create policy "perfil propio o admin" on perfiles for select using (id=auth.uid() or rol_actual()='admin');
drop policy if exists "admin gestiona perfiles" on perfiles; create policy "admin gestiona perfiles" on perfiles for all using (rol_actual()='admin') with check (rol_actual()='admin');
drop policy if exists "publico ve activos" on productos; create policy "publico ve activos" on productos for select using (activo or rol_actual() is not null);
drop policy if exists "admin y almacen editan" on productos; create policy "admin y almacen editan" on productos for all using (rol_actual() in ('admin','almacen')) with check (rol_actual() in ('admin','almacen'));
drop policy if exists "todos ven ajustes" on ajustes; create policy "todos ven ajustes" on ajustes for select using (true);
drop policy if exists "admin edita ajustes" on ajustes; create policy "admin edita ajustes" on ajustes for update using (rol_actual()='admin');
-- Productos de ejemplo (PRECIOS DE EJEMPLO: edítelos en el panel). Solo se cargan si la tabla está vacía.
insert into productos(nombre,categoria,descripcion,precio,precio_mayor,min_mayor,stock,imagen_url,destacado)
select * from (values
('Silla plástica blanca','Sillas','Apilable y resistente al sol. Ideal para eventos y restaurantes.',45,40,12,200,'/sillas/blanca.svg',true),
('Silla plástica negra','Sillas','Apilable, soporta hasta 150 kg.',48,43,12,120,'/sillas/negra.svg',false),
('Silla plástica roja','Sillas','Color vivo, apta para interior y exterior.',48,43,12,80,'/sillas/roja.svg',false),
('Silla plástica azul','Sillas','Respaldo con ranuras, fácil de limpiar.',48,43,12,8,'/sillas/azul.svg',false),
('Mesa plástica redonda','Mesas','Mesa de 80 cm con pedestal, liviana y lavable.',160,145,6,40,'/productos/mesa.svg',true),
('Balde plástico 20 L','Baldes','Con asa metálica reforzada, uso doméstico e industrial.',25,22,12,150,'/productos/balde.svg',false),
('Tanque de agua 1000 L','Tanques','Tanque con tapa, protección contra rayos UV.',650,0,1,15,'/productos/tanque.svg',true),
('Cesto de ropa','Hogar','Con ranuras de ventilación, 40 L.',35,30,12,60,'/productos/cesto.svg',false)
) v(a,b,c,d,e,f,g,h,i) where not exists (select 1 from productos);
