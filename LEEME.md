# DONPLAST: pasos
## Supabase
1. Cree un proyecto en supabase.com.
2. Authentication > Providers > Email: desactive "Confirm email".
3. Authentication > Users > Add user: su correo y contraseña de administrador (Auto Confirm).
4. SQL Editor: pegue `supabase/01_schema.sql` y presione Run (crea tablas, permisos y 4 sillas de ejemplo).
5. Edite el correo en `supabase/02_admin_inicial.sql` y ejecútelo.
6. Project Settings > API: copie "Project URL", la clave anon y la clave service_role.
## Netlify
1. Suba el proyecto a GitHub; en Netlify use "Import from Git".
2. Environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY.
3. Deploy. Entre a /login. Desde /admin: Productos, Tienda (nombre, frase, WhatsApp, moneda) y Usuarios.
Permisos: admin todo; almacén edita productos; vendedor solo consulta.
