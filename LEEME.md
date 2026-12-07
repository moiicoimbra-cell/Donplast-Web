# DONPLAST

## 1. Supabase
1. SQL Editor: pega TODO `supabase/01_schema.sql` y pulsa Run. Sirve para base nueva o existente.
2. Authentication > Users > Add user > Create new user (marca "Auto Confirm User").
3. En `supabase/02_hacer_admin.sql` cambia el correo, pégalo en SQL Editor y pulsa Run.
El almacenamiento de fotos ("productos", público) lo crea el SQL.

## 2. Vercel
Settings > Environment Variables:
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (secreta; necesaria para crear usuarios desde el panel)

Después: Deployments > Redeploy.

## 3. Panel
Entra a /login. Pestañas: Productos, Tienda y Usuarios.
