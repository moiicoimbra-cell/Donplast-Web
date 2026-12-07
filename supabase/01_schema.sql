-- DONPLAST: ejecutar TODO este archivo en Supabase > SQL Editor.
-- Sirve para una base nueva o para la que ya tienes. Se puede ejecutar varias veces:
-- no borra datos ni pisa lo que hayas editado en el panel.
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

-- Campos nuevos del catálogo
alter table productos add column if not exists codigo text;
create unique index if not exists productos_codigo on productos(codigo);
alter table productos add column if not exists medidas text default '';
alter table productos add column if not exists colores text[] default '{}';
alter table productos add column if not exists tallas text[] default '{}';
alter table productos add column if not exists precio_docena numeric(10,2) default 0;
alter table productos add column if not exists precio_cuarta numeric(10,2) default 0;
alter table productos add column if not exists fotos_color jsonb default '{}';
alter table productos add column if not exists orden int default 1000;
-- stock vacío = sin control de stock; 0 = agotado
alter table productos alter column stock drop default;

alter table ajustes add column if not exists facebook text default '';
alter table ajustes add column if not exists instagram text default '';
alter table ajustes add column if not exists anio text default '2027';
update ajustes set whatsapp='59164543896' where id=1 and coalesce(whatsapp,'')='';
update ajustes set facebook='https://www.facebook.com/profile.php?id=61583965014280' where id=1 and coalesce(facebook,'')='';
update ajustes set instagram='https://www.instagram.com/donplast/' where id=1 and coalesce(instagram,'')='';
update ajustes set banner='Vasos, baldes, tuppers, cajas organizadoras, sillas, mesas y más. Arma tu pedido y envíalo por WhatsApp.'
 where id=1 and banner='Sillas, mesas, baldes y tanques de plástico al por mayor y menor.';

-- Fotos subidas desde el panel
insert into storage.buckets(id,name,public) values('productos','productos',true) on conflict (id) do nothing;
drop policy if exists "donplast sube fotos" on storage.objects;
create policy "donplast sube fotos" on storage.objects for insert to authenticated
 with check (bucket_id='productos' and public.rol_actual() in ('admin','almacen'));

-- Oculta (no borra) los productos de ejemplo de la versión anterior
update productos set activo=false where codigo is null and imagen_url in
('/sillas/blanca.svg','/sillas/negra.svg','/sillas/roja.svg','/sillas/azul.svg','/productos/mesa.svg','/productos/balde.svg','/productos/tanque.svg','/productos/cesto.svg');

-- Productos del catálogo (precio 0 = "Consultar precio")
insert into productos(codigo,nombre,categoria,descripcion,medidas,colores,tallas,precio,precio_docena,precio_cuarta,imagen_url,fotos_color,destacado,orden) values
('mund','Vaso mundialero','Vasos y tomatodos','Vaso con diseño mundialero, con tapa y bombilla.','','{}'::text[],'{}'::text[],12,120,0,'/catalogo/mund1.webp','{}'::jsonb,false,10),
('copa','Tomatodo copa mundial','Vasos y tomatodos','Capacidad de 750 ml.','Alto 29 cm','{}'::text[],'{}'::text[],20,180,0,'/catalogo/copa.webp','{}'::jsonb,false,20),
('v1l','Vaso de 1 litro','Vasos y tomatodos','Plástico resistente. Incluye tapa y bombilla.','',array['Gris','Durazno','Azul','Celeste','Turquesa','Verde agua','Verde','Verde limón','Verde oscuro','Petróleo','Negro','Amarillo','Naranja','Rosado','Fucsia','Morado','Lila']::text[],'{}'::text[],0,0,0,'/catalogo/v1l.webp','{}'::jsonb,false,30),
('v500','Vaso de 500 ml','Vasos y tomatodos','Plástico liviano, perfecto para eventos. Incluye tapa y bombilla.','',array['Amarillo','Naranja','Rojo','Azul','Turquesa','Celeste claro','Lila','Fucsia']::text[],'{}'::text[],0,0,0,'/catalogo/v500.webp','{}'::jsonb,false,40),
('vtoma','Vaso tomatodo 500 ml','Vasos y tomatodos','Perfecto para eventos y cumpleaños.','',array['Amarillo','Rojo','Negro','Celeste claro','Lila','Durazno','Verde oscuro','Fucsia']::text[],'{}'::text[],0,0,0,'/catalogo/vtoma.webp','{}'::jsonb,false,50),
('v450','Vaso de 450 ml','Vasos y tomatodos','Plástico duradero para uso diario. Textura porosa.','',array['Verde','Naranja','Rojo','Amarillo','Celeste','Celeste claro','Verde agua','Petróleo','Morado','Lila','Durazno','Fucsia']::text[],'{}'::text[],0,0,0,'/catalogo/v450.webp','{}'::jsonb,false,60),
('v350','Vaso de 350 ml','Vasos y tomatodos','Plástico rígido y resistente, similar al de 450 ml.','',array['Naranja','Amarillo','Rojo','Celeste','Lila','Durazno','Petróleo','Fucsia','Verde agua']::text[],'{}'::text[],0,0,0,'/catalogo/v350.webp','{}'::jsonb,false,70),
('toma700','Tomatodo 700 ml','Vasos y tomatodos','Tapa deportiva, fácil de manipular y transportar.','',array['Natural','Fucsia','Morado','Negro','Azul','Celeste','Verde agua','Turquesa','Verde oscuro','Naranja','Rojo','Amarillo']::text[],'{}'::text[],0,0,0,'/catalogo/toma700.webp','{}'::jsonb,false,80),
('bcanasta','Balde para canasta','Cumpleaños','Para armar canastas de cumpleaños.','Alto 16 cm, diámetro 15,5 cm',array['Amarillo','Rojo','Negro','Verde oscuro','Lila','Durazno','Verde limón']::text[],'{}'::text[],0,0,0,'/catalogo/bcanasta.webp','{}'::jsonb,false,90),
('caperu','Canasta Caperucita','Cumpleaños','Canasta calada con dos asas.','Alto 14 cm, ancho 18 cm, largo 26 cm',array['Verde oscuro','Azul','Morado','Verde limón','Celeste']::text[],'{}'::text[],0,0,0,'/catalogo/caperu.webp','{}'::jsonb,false,100),
('cumplea','Canasta cumpleañera','Cumpleaños','Canasta calada con asa.','Alto 16 cm, diámetro 16 cm',array['Amarillo','Verde oscuro','Fucsia','Celeste','Rojo','Rosado']::text[],'{}'::text[],0,0,0,'/catalogo/cumplea.webp','{}'::jsonb,false,110),
('btapa','Balde con tapa','Cumpleaños','Balde con tapa y asa.','Alto 14 cm, diámetro 19 cm',array['Negro','Verde oscuro','Verde','Naranja','Lila','Fucsia','Turquesa','Rosado']::text[],'{}'::text[],0,0,0,'/catalogo/btapa.webp','{}'::jsonb,false,120),
('lonchera','Lonchera','Tupper','Contenedor plástico con clip de seguridad para merienda.','',array['Durazno','Celeste']::text[],'{}'::text[],0,0,0,'/catalogo/lonchera.webp','{}'::jsonb,false,130),
('division','Tupper con división','Tupper','Con clips de seguridad, reutilizable.','',array['Natural','Celeste claro','Durazno','Lila','Petróleo']::text[],'{}'::text[],0,0,0,'/catalogo/division.webp','{}'::jsonb,false,140),
('c4','Caja 4 L','Cajas organizadoras','Caja organizadora con tapa.','Alto 9,5 cm, largo 31 cm, ancho 17 cm',array['Rojo','Celeste','Turquesa','Petróleo','Fucsia','Durazno','Lila']::text[],'{}'::text[],0,0,0,'/catalogo/c4.webp','{}'::jsonb,false,150),
('c16','Caja 16 L','Cajas organizadoras','Caja organizadora con tapa.','Alto 14 cm, largo 41 cm, ancho 29,1 cm',array['Azul','Celeste','Celeste claro','Verde limón','Fucsia','Rojo']::text[],'{}'::text[],35,0,100,'/catalogo/c16.webp','{}'::jsonb,false,160),
('c30','Caja 30 L','Cajas organizadoras','Tapa transparente y clip de seguridad.','Alto 27 cm, largo 45 cm, ancho 36,5 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/c30.webp','{}'::jsonb,false,170),
('c40','Caja 40 L','Cajas organizadoras','Clip de seguridad y ruedas.','Alto 28 cm, largo 61 cm, ancho 36,5 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/c40.webp','{}'::jsonb,false,180),
('c54','Caja 54 L','Cajas organizadoras','Para almacenar y organizar objetos.','Alto 28 cm, largo 61 cm, ancho 36,5 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/c54.webp','{}'::jsonb,false,190),
('c74','Caja 74 L','Cajas organizadoras','Clip de seguridad y ruedas.','Alto 35 cm, largo 60 cm, ancho 48 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/c74.webp','{}'::jsonb,false,200),
('torito','Canasta Torito','Cajas organizadoras','Canasta calada para carga.','Alto 26,5 cm, largo 47 cm, ancho 34 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/torito.webp','{}'::jsonb,false,210),
('s_con','Silla con brazo','Sillas y mesas','Silla plástica con apoyabrazos.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/s_con.webp','{}'::jsonb,false,220),
('s_sin','Silla sin brazo','Sillas y mesas','Silla plástica sin apoyabrazos.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/s_sin.webp','{}'::jsonb,false,230),
('pap_con','Papelera con brazo','Sillas y mesas','Silla Papelera con apoyabrazos.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/pap_con.webp','{}'::jsonb,false,240),
('pap_sin','Papelera sin brazo','Sillas y mesas','Silla Papelera sin apoyabrazos.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/pap_sin.webp','{}'::jsonb,false,250),
('wanda','Silla Wanda','Sillas y mesas','Silla plástica con respaldo calado.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/wanda.webp','{}'::jsonb,true,260),
('buri','Silla Buri','Sillas y mesas','Silla plástica con respaldo de listones.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/buri.webp','{}'::jsonb,false,270),
('alfa_con','Silla Alfa con brazo','Sillas y mesas','Patas de aluminio y apoyabrazos.','',array['Negro','Rojo']::text[],'{}'::text[],0,0,0,'/catalogo/alfa_con.webp','{}'::jsonb,false,280),
('alfa','Silla Alfa sin brazo','Sillas y mesas','Patas de aluminio.','',array['Rojo','Naranja','Negro','Amarillo','Café']::text[],'{}'::text[],0,0,0,'/catalogo/alfa_roja.webp','{"Rojo": "/catalogo/alfa_roja.webp", "Naranja": "/catalogo/alfa_naranja.webp", "Negro": "/catalogo/alfa_negra.webp", "Café": "/catalogo/alfa_cafe.webp"}'::jsonb,true,290),
('shia_con','Silla Shia con brazo','Sillas y mesas','Textura tejida, patas de aluminio.','',array['Beige','Café claro']::text[],'{}'::text[],0,0,0,'/catalogo/shia_con.webp','{}'::jsonb,false,300),
('shia_sin','Silla Shia sin brazo','Sillas y mesas','Textura tejida, patas de aluminio.','',array['Beige','Café claro']::text[],'{}'::text[],0,0,0,'/catalogo/shia_sin.webp','{}'::jsonb,true,310),
('trama','Silla Trama','Sillas y mesas','Acabado tejido de ratán.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/trama.webp','{}'::jsonb,true,320),
('mara','Silla Mara','Sillas y mesas','Textura en estilo de madera.','','{}'::text[],'{}'::text[],0,0,0,'/catalogo/mara.webp','{}'::jsonb,false,330),
('mesa','Mesa plástica','Sillas y mesas','Mesa cuadrada.','Alto 72 cm, largo 72,5 cm, ancho 72,5 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/mesa.webp','{}'::jsonb,false,340),
('mwanda','Mesa plástica Wanda','Sillas y mesas','Mesa cuadrada desarmable.','Largo 72 cm, ancho 72 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/mwanda.webp','{}'::jsonb,false,350),
('malum','Mesa patas de aluminio','Sillas y mesas','Tablero plástico y patas de aluminio.','Alto 72 cm, largo 75,5 cm, ancho 75,5 cm',array['Negro','Rojo']::text[],'{}'::text[],0,0,0,'/catalogo/malum.webp','{}'::jsonb,true,360),
('ratan','Mesa con detalle ratán','Sillas y mesas','Borde con textura de ratán.','Alto 75 cm, largo 79 cm, ancho 79 cm','{}'::text[],'{}'::text[],0,0,0,'/catalogo/ratan.webp','{}'::jsonb,false,370),
('yarda','Yarda','Extras','Estructura estable y fácil de manipular, para fiestas.','',array['Negro','Blanco','Rojo','Azul','Fucsia','Naranja','Verde limón','Amarillo']::text[],'{}'::text[],0,0,0,'/catalogo/yarda.webp','{}'::jsonb,false,380),
('maceta','Maceta','Extras','Alta durabilidad, liviana y fácil de limpiar. Para interiores y exteriores.','',array['Negro','Terracota','Rojo','Blanco']::text[],array['#12','#10','#9','#8','#6','#4','#2']::text[],0,0,0,'/catalogo/maceta.webp','{}'::jsonb,false,390)
on conflict (codigo) do nothing;
