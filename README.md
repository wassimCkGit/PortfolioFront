# Interactive CV Portfolio

Base Angular moderna para un portfolio interactivo de CV con zonas publicas y privadas, routing lazy, layout autenticado, menu tipado y autenticacion OIDC preparada por `environment`.

## Ejecutar

```bash
ng serve
ng build
```

La aplicacion arranca en modo `mock` por defecto para poder probar login y rutas privadas sin un proveedor real.

## Configuracion OIDC

Edita estos archivos:

- `src/environments/environment.development.ts`
- `src/environments/environment.ts`

Campos disponibles:

- `mode`: `'mock'` o `'oidc'`
- `authority`
- `clientId`
- `redirectUri`
- `postLogoutRedirectUri`
- `scope`
- `responseType`

Notas:

- No hay secretos hardcodeados.
- Si activas `mode: 'oidc'`, la app ya construye la redireccion al proveedor.
- El intercambio real del `authorization code` con el proveedor debe conectarse en `src/app/core/auth/auth.ts`, dentro de `#handleOidcCallback()`.

## Estructura base

- `src/app/core/auth`: servicio de auth con signals, guard e interceptor.
- `src/app/core/layout`: shell autenticado, navbar y side menu.
- `src/app/core/navigation`: configuracion central del menu.
- `src/app/features/auth/login`: login accesible.
- `src/app/features/home`: landing publica.
- `src/app/features/portfolio`: base privada del CV interactivo.
- `src/app/shared/ui`: UI reutilizable simple.

## Anadir un modulo al menu

1. Agrega un item tipado en `src/app/core/navigation/app-navigation.ts`.
2. Si necesitas restringirlo, define `requiredRole`.
3. Sustituye el placeholder actual en `src/app/features/portfolio/portfolio-page` por un componente o ruta hija dedicada.
4. Si el modulo crece, crea su propio archivo `*.routes.ts` y cargalo en lazy.

## Estado actual

- Landing publica lista.
- Login accesible con estado de carga y error.
- Shell privado con navbar, menu y `router-outlet`.
- Rutas privadas protegidas por guard.
- Build validado con `ng build`.
