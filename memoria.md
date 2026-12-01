# Materia · Memoria de desarrollo

## Del atlas al sistema de cuentas

El proyecto partió del atlas Bento de arquitectura italiana. El objetivo fue añadir una cuenta por lector, conservar su perfil y mostrar cuándo había iniciado sesión. El primer documento nuevo fue [design.md](design.md). A partir de él se reutilizaron los colores, las fotografías, el tema oscuro y la tipografía de la portada. Los formularios comparten una hoja de estilos y un único archivo JavaScript.

## Herramientas e instrucciones

El proyecto se abrió en Visual Studio Code. La asistencia se realizó con Codex de OpenAI, basado en GPT-6, desde la aplicación de escritorio y sobre los mismos archivos del editor. No se contrató una API adicional. Codex se utilizó durante el periodo de prueba de un plan de pago de OpenAI. Firebase proporciona el backend y los emuladores, y GitHub almacena la entrega.

Entre los mensajes reales estuvieron «Haz esto», acompañado del enunciado completo, y «Sigue haciendo la tarea y luego subela agithub». Dos instrucciones literales del contexto que guiaron decisiones de implementación fueron «La aplicación deberá mantener una coherencia estética con la página web desarrollada en la tarea anterior» y «No se deberán almacenar contraseñas en Firestore ni en ningún otro almacenamiento propio de la aplicación». El primero condujo a reutilizar el atlas. El segundo determinó la separación entre credenciales y perfil.

## Qué ocurre al pulsar el botón

1. El navegador comprueba los campos obligatorios, el patrón de correo, el año y la coincidencia entre contraseñas. Las claves aparecen ocultas y cada botón Mostrar controla únicamente su campo.
2. Authentication crea las credenciales y asigna un UID. Firestore guarda nombre, apellidos, año, dirección y fecha de alta en `usuarios/{uid}`. Si falla la escritura tras crear la identidad, el formulario permite completar el perfil.
3. En cada entrada correcta, Authentication valida la contraseña. El cliente abre una transacción en `usuarios/{uid}/accesos` para escribir la hora del servidor. Una referencia temporal en la pestaña permite reintentar la escritura sin duplicarla al recargar.
4. Firestore limita la lectura al propietario y comprueba los campos permitidos, los tipos, los límites del perfil y la marca temporal. El navegador presenta los datos con texto plano. La sesión termina al pulsar Cerrar sesión.

## Revisión y pruebas

Las pruebas de navegador se ejecutaron en Chrome con los emuladores oficiales de Authentication, Firestore y Hosting. Se usaron datos ficticios y una contraseña aleatoria. Se probó el formulario vacío, correo mal formado, claves distintas, mostrar y ocultar la clave, alta completa, contraseña incorrecta, acceso correcto, persistencia tras recargar, cierre de sesión y la vista de 375 px. El mismo recorrido se repitió en la web pública con una cuenta ficticia. Las cinco capturas de la entrega corresponden a esta última prueba.

La configuración exigió instalar la CLI y disponer de Java 21 para Firestore. Para la plataforma remota, Google Cloud exigió aceptar sus condiciones y Firebase requirió un paso adicional de vinculación. El proyecto quedó vinculado en el plan Spark. Se activó Correo/Contraseña y se desplegaron Hosting y las reglas de la base predeterminada en europe-west1. La sesión pública mostró el perfil y la fecha de acceso después de autenticar al usuario.

## Revisión personal para la entrega

Abre `cuentas.js` en VS Code y sigue un alta desde `validar` hasta `guardarPerfil`. Comprueba qué campo vincula el perfil con la cuenta, por qué la fecha procede del servidor y qué sucede al recargar. Documenta con tus palabras las pruebas que hayas repetido personalmente.

## Referencias

- [Autenticación con contraseña en Firebase](https://firebase.google.com/docs/auth/web/password-auth)
- [Condiciones en las reglas de seguridad de Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions)

