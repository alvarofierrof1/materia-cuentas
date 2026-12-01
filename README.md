# Materia · Registro y autenticación

Aplicación académica de arquitectura italiana. La portada conserva el atlas Bento y añade el enlace **Cuenta** para crear un perfil, iniciar sesión y consultar los cinco accesos más recientes. Utiliza datos ficticios durante la evaluación.

[Abrir la aplicación publicada en Firebase Hosting](https://materia-atlas-7e42.web.app/). Para evaluar el flujo, entra en **Cuenta**, registra un perfil ficticio y consulta el historial después de iniciar sesión.

## Probar en local

Con Node.js 22 o superior, la CLI de Firebase y Java 21 en el PATH, abre esta carpeta en VS Code y ejecuta:

```sh
firebase emulators:start --project demo-materia --only auth,firestore,hosting
```

Abre <http://127.0.0.1:8176>. Los emuladores arrancan con datos temporales. Elige **Cuenta → Crear cuenta**. Tras el alta, inicia sesión y verifica la fecha de acceso. Recarga para comprobar que la lista conserva el mismo número de entradas. Cierra la sesión e identifícate de nuevo para añadir otra.

## Estructura

- `public/index.html` contiene la portada. `registro.html` y `login.html` comparten los estilos de Materia y el módulo de comportamiento `cuentas.js`.
- `public/sdk/` incluye los paquetes de Firebase JS 11.10.0 utilizados en el navegador.
- `firebase.json` define Hosting y los emuladores. `firestore.rules` restringe el acceso al propietario del perfil.
- [Sistema de diseño](design.md), [memoria del proyecto](memoria.md) y [capturas de las pruebas](capturas/).

## Despliegue en Firebase

En un proyecto de Firebase, registra una aplicación web, habilita el proveedor Correo/Contraseña y crea la base de datos predeterminada de Cloud Firestore en modo nativo. Publica con `firebase deploy --only firestore:rules,hosting --project ID_DEL_PROYECTO`. En el dominio de Hosting, la web obtiene la configuración pública de su proyecto desde `/__/firebase/init.json`. GitHub conserva el código fuente.

