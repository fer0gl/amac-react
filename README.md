# Bolsa de trabajo AMAC

Proyecto final de la bolsa de trabajo de AMAC. La hicimos en React con Vite, usando Supabase para la base de datos y el inicio de sesión, y está publicada en Vercel.

Página:(https://amac-react-git-main-fer0gls-projects.vercel.app/)
        (https://amac-react-m1j3nha77-fer0gls-projects.vercel.app/)


## Integrantes

- Dana Sofía Sánchez Beltrán
- Frida Ordaz
- Fernando Garza

## Qué se puede hacer

Como candidato:

- Ver las vacantes activas, buscar por puesto o ubicación y filtrar por horario o categoría
- Ver el detalle de una vacante y llamar a la empresa si dejó teléfono
- Registrarse, iniciar sesión y cerrar sesión
- Postularse a una vacante, solo si AMAC ya aprobó su registro
- Ver sus solicitudes y cancelarlas mientras no estén aceptadas o rechazadas

Como empresa:

- Registrarse
- Publicar vacantes
- Pausar, reactivar o cerrar sus vacantes
- Ver a los candidatos que se postularon y cambiar el estatus de cada solicitud

## Cómo correrlo

Se necesita Node 20 o más reciente.

```
npm install
npm run dev
```

Antes hay que crear un archivo .env.local en la raíz con la URL y la publishable key del proyecto de Supabase. En .env.example está cómo debe quedar.

## Base de datos

Todo lo de la base está en supabase/schema.sql: las tablas, el trigger que crea el perfil al registrarse y las políticas RLS. Se corre una sola vez en el SQL Editor de Supabase.

Las rutas protegidas de React solo esconden pantallas. Lo que de verdad impide ver o cambiar datos ajenos son las políticas RLS.

Para aprobar a un candidato, en el Table Editor de Supabase se cambia el campo aprobado a true en la tabla perfiles.
