# DONPLAST
## Supabase
1. Authentication > Providers > Email: desactive "Confirm email". Cree su usuario administrador (Auto Confirm).
2. SQL Editor: pegue TODO `supabase/01_schema.sql` y Run (se puede ejecutar varias veces sin problema).
3. Edite el correo en `supabase/02_admin_inicial.sql` y ejecútelo.
## Vercel
Settings > Environment Variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY. Luego Deployments > Redeploy.
Entre a /login. En /admin: Productos, Tienda (WhatsApp, dirección, horario) y Usuarios.
