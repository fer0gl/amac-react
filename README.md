# Bolsa de trabajo AMAC

Proyecto final de la bolsa de trabajo de AMAC. La hicimos en React con Vite, usando Supabase para la base de datos y el inicio de sesión, y está publicada en Vercel.

Página: https://amac-react-zeta.vercel.app

## Integrantes

- Fernando Garza: configuración del proyecto, conexión con Supabase, sesión y rutas protegidas, base de datos con sus políticas RLS y publicación en Vercel.
- Dana Sofía Sánchez Beltrán: flujo del candidato, con el listado de vacantes, búsqueda y filtros, detalle, registro, postulación y mis solicitudes.
- Frida Ordaz: flujo de la empresa, con el registro, publicar vacante, mis vacantes y las solicitudes recibidas.

## Tecnologías

- React con Vite y React Router
- Supabase: Auth para las cuentas y PostgreSQL con RLS para los datos
- Vercel para publicar, conectado a este repositorio

## Cómo correrlo

Se necesita Node 20 o más reciente.

```
npm install
```

Después hay que crear un archivo .env.local en la raíz con los datos del proyecto de Supabase. En .env.example está cómo debe quedar:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

Y para abrirlo en http://localhost:5173:

```
npm run dev
```

## Cuentas de prueba

| Tipo | Correo | Contraseña |
|---|---|---|
| Candidato aprobado | 	candidato.aprobado@prueba.com | AmacPrueba1 |
| Candidato sin aprobar | candidato.nuevo@prueba.com | AmacPrueba1 |
| Empresa | empresa@prueba.com | AmacPrueba1 |

## Base de datos

![Diagrama de la base de datos](supabase/diagrama.png)

Son tres tablas:

- perfiles: un registro por cada usuario de Supabase Auth, con su rol (candidato, empresa o admin) y si AMAC ya lo aprobó.
- vacantes: cada vacante pertenece a una empresa.
- solicitudes: une a un candidato con una vacante. Tiene una restricción unique para que nadie se postule dos veces a la misma vacante.

El SQL completo está en supabase/esquema.sql. Ahí también está el trigger que crea el perfil cuando alguien se registra.

Las rutas protegidas de React solo esconden pantallas. Lo que de verdad impide ver o cambiar datos ajenos son estas políticas RLS:

Perfiles

- Cada quien ve su perfil: un usuario solo puede leer su propia fila.
- Todos ven los perfiles de empresas: así el nombre de la empresa aparece en las vacantes, aunque no haya sesión.
- La empresa ve a quien aplicó a sus vacantes: una empresa solo ve los datos de los candidatos que se postularon con ella.
- Cada quien edita su perfil: solo puede cambiar su propia fila, y nunca su rol ni el campo aprobado.

Vacantes

- Ver vacantes activas o las propias: el público solo ve las activas, y la empresa también ve sus vacantes pausadas y cerradas.
- El candidato sigue viendo las vacantes a las que aplicó, aunque después se pausen o se cierren.
- Solo empresas publican, a su nombre: un candidato no puede crear vacantes, y una empresa no puede publicar a nombre de otra.
- La empresa edita sus vacantes: solo puede pausar, reactivar o cerrar las suyas.

Solicitudes

- El candidato ve las suyas y la empresa ve las de sus vacantes.
- Solo candidatos aprobados se postulan: la solicitud tiene que ser a su nombre, empezar como Enviada y ser a una vacante activa.
- El candidato cancela si no está resuelta: solo puede pasar de Enviada o En revisión a Cancelada.
- La empresa cambia el estatus: solo en sus vacantes, a En revisión, Aceptada o Rechazada, y no si el candidato ya canceló.

Para aprobar a un candidato, en el Table Editor de Supabase se cambia el campo aprobado a true en la tabla perfiles.

## Requerimientos

| RF | Qué es | Estado |
|---|---|---|
| RF-001 | Listado de vacantes activas desde la base de datos | ✅ |
| RF-002, RF-007 | Búsqueda por título o ubicación y filtros por horario y categoría | ✅ |
| RF-003 | Detalle de la vacante | ✅ |
| RF-051 | Botón Llamar solo si la vacante tiene teléfono | ✅ |
| RF-011, RF-012, RF-013 | Registro de candidato con términos obligatorios | ✅ |
| RF-008, RF-009 | Inicio y cierre de sesión con error genérico | ✅ |
| RF-004 | Postularse, sin poder aplicar dos veces | ✅ |
| RF-054 | Solo candidatos aprobados se postulan, la aprobación se hace desde Supabase | ✅ |
| RF-005 | Mis solicitudes con fecha, vacante, empresa y estatus | ✅ |
| RF-006 | Cancelar solicitud con confirmación, excepto aceptadas o rechazadas | ✅ |
| RF-015 | Registro de empresa simplificado | ✅ |
| RF-019 | Publicar vacante con validación y teléfono opcional | ✅ |
| RF-020, RF-021 | Mis vacantes con número de solicitudes, pausar, reactivar y cerrar | ✅ |
| RF-022 | Solicitudes recibidas con nombre, edad, colonia y experiencia | ✅ |
| RF-024 | Cambio de estatus de la solicitud | ✅ |
| RF-010 | Rutas por rol y RLS en todas las tablas | ✅ |
| RF-054 extra | Panel de administrador para aprobar candidatos | ❌ |
| RF-014, RF-017 | Editar perfil | ❌ |
| RF-016 | Logo de la empresa con Supabase Storage | ❌ |
| RF-029 | Recuperar contraseña | ❌ |
| RF-041 | Vacantes favoritas | ❌ |
| RF-055 | Proceso de selección por etapas | ❌ |
| RF-024 extra | Fecha de cambio de estatus | ❌ |
