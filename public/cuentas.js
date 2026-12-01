'use strict';
const form = document.querySelector('form');
const registro = form.id === 'registro';
const estado = document.querySelector('#estado');
const enviar = form.querySelector('[type=submit]');
const porId = id => document.getElementById(id);
let auth, db, completar = false;
const anioActual = new Date().getFullYear();
if (registro) porId('anio').max = anioActual;

function validar() {
  let primero = null;
  for (const campo of form.querySelectorAll('input:not(:disabled)')) {
    const valor = campo.type === 'password' || ['clave','repetir'].includes(campo.id) ? campo.value : campo.value.trim();
    let mensaje = '';
    if (!valor) mensaje = 'Completa este campo.';
    else if (campo.id === 'correo' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) mensaje = 'Introduce un correo con un dominio válido.';
    else if (registro && campo.id === 'clave' && valor.length < 6) mensaje = 'Utiliza al menos 6 caracteres.';
    else if (campo.id === 'repetir' && valor !== porId('clave').value) mensaje = 'Las contraseñas deben coincidir.';
    else if (campo.id === 'anio' && (!Number.isInteger(Number(valor)) || valor < 1900 || valor > anioActual)) mensaje = 'Introduce un año entre 1900 y ' + anioActual + '.';
    campo.setAttribute('aria-invalid', String(Boolean(mensaje)));
    porId(campo.id + '-error').textContent = mensaje;
    if (mensaje && !primero) primero = campo;
  }
  primero?.focus();
  return !primero;
}

for (const boton of document.querySelectorAll('.alternar')) {
  boton.addEventListener('click', () => {
    const campo = porId(boton.getAttribute('aria-controls'));
    const mostrar = campo.type === 'password';
    campo.type = mostrar ? 'text' : 'password';
    boton.textContent = mostrar ? 'Ocultar' : 'Mostrar';
    boton.setAttribute('aria-label', boton.textContent + ' ' + campo.labels[0].textContent.toLowerCase());
  });
}

function modoPerfil() {
  completar = true;
  for (const id of ['correo','clave','repetir']) {
    porId(id).disabled = true;
    porId(id).value = '';
    porId(id).closest('.campo').hidden = true;
  }
  document.querySelector('h1').textContent = 'Completar perfil';
  enviar.textContent = 'Guardar perfil';
}

async function perfil(usuario) {
  return db.collection('usuarios').doc(usuario.uid).get({source:'server'});
}

async function guardarPerfil(usuario) {
  const ref = db.collection('usuarios').doc(usuario.uid);
  const datos = {
    nombre: porId('nombre').value.trim(), apellidos: porId('apellidos').value.trim(),
    direccion: porId('direccion').value.trim(), anio: Number(porId('anio').value),
    alta: firebase.firestore.FieldValue.serverTimestamp()
  };
  await db.runTransaction(async tx => {
    if (!(await tx.get(ref)).exists) tx.set(ref, datos);
  });
}

async function anotarAcceso(usuario) {
  const clave = 'materia-acceso-' + usuario.uid;
  const accesos = db.collection('usuarios').doc(usuario.uid).collection('accesos');
  const pendiente = sessionStorage.getItem(clave);
  if (!pendiente) return;
  const ref = accesos.doc(pendiente);
  const token = await usuario.getIdTokenResult();
  await db.runTransaction(async tx => {
    if (!(await tx.get(ref)).exists) tx.set(ref, {
      fecha: firebase.firestore.FieldValue.serverTimestamp(), autenticacion: token.claims.auth_time
    });
  });
  sessionStorage.removeItem(clave);
}

async function mostrarSesion(usuario) {
  const ficha = await perfil(usuario);
  if (!ficha.exists) {
    location.replace('registro.html');
    return;
  }
  await anotarAcceso(usuario);
  const accesos = await ficha.ref.collection('accesos').orderBy('fecha','desc').limit(5).get({source:'server'});
  const formato = new Intl.DateTimeFormat('es-ES', {dateStyle:'long', timeStyle:'medium'});
  porId('historial').replaceChildren(...accesos.docs.map(doc => {
    const item = document.createElement('li');
    item.textContent = formato.format(doc.get('fecha').toDate());
    return item;
  }));
  porId('identidad').textContent = ficha.get('nombre') + ' · ' + usuario.email;
  document.querySelector('h1').textContent = 'Tu cuenta';
  form.hidden = true;
  form.reset();
  porId('sesion').hidden = false;
  document.querySelector('.pie-cuenta').hidden = true;
  estado.textContent = 'Sesión iniciada.';
}

function explicar(error) {
  const errores = {
    'auth/invalid-email':'Revisa el formato del correo.',
    'auth/email-already-in-use':'Ese correo ya tiene una cuenta. Utiliza el enlace para iniciar sesión.',
    'auth/weak-password':'La contraseña es demasiado corta.',
    'auth/too-many-requests':'Demasiados intentos. Prueba más tarde.',
    'auth/network-request-failed':'Comprueba tu conexión y vuelve a intentarlo.'
  };
  if (['auth/invalid-credential','auth/wrong-password','auth/user-not-found','auth/user-disabled'].includes(error.code))
    return 'El correo o la contraseña son incorrectos.';
  return errores[error.code] || 'No se ha podido completar la operación. Comprueba la conexión y vuelve a intentarlo.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (enviar.disabled || !validar()) return;
  enviar.disabled = true;
  estado.textContent = 'Un momento…';
  try {
    if (registro) {
      if (!completar) {
        await auth.createUserWithEmailAndPassword(porId('correo').value.trim(), porId('clave').value);
        modoPerfil();
      }
      await guardarPerfil(auth.currentUser);
      await auth.signOut();
      location.replace('login.html?alta=ok');
    } else {
      const {user} = await auth.signInWithEmailAndPassword(porId('correo').value.trim(), porId('clave').value);
      sessionStorage.setItem('materia-acceso-' + user.uid, db.collection('usuarios').doc().id);
      await mostrarSesion(user);
    }
  } catch (error) {
    estado.textContent = completar ? 'Tus credenciales ya están creadas. Vuelve a pulsar Guardar perfil para completar el alta.' : explicar(error);
    if (!registro && auth.currentUser) {
      estado.textContent = 'Tu identidad está confirmada. Recarga para recuperar el perfil y completar el registro de acceso.';
      form.hidden = true;
    }
  } finally { enviar.disabled = false; }
});

porId('salir').onclick = async () => {
  try { await auth.signOut(); location.replace('login.html'); }
  catch { estado.textContent = 'No se pudo cerrar la sesión. Inténtalo otra vez.'; }
};

async function iniciar() {
  const local = ['127.0.0.1','localhost'].includes(location.hostname) && location.port === '8176';
  let config;
  if (local) config = {projectId:'demo-materia',apiKey:'demo-materia',authDomain:'demo-materia.firebaseapp.com'};
  else {
    const respuesta = await fetch('/__/firebase/init.json');
    if (!respuesta.ok) throw new Error('Configuración de Hosting no disponible');
    config = await respuesta.json();
  }
  firebase.initializeApp(config);
  auth = firebase.auth();
  db = firebase.firestore();
  if (local) {
    auth.useEmulator('http://127.0.0.1:9099', {disableWarnings:true});
    db.useEmulator('127.0.0.1',8088);
  }
  await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
  await new Promise((resolve,reject) => {
    const cancelar = auth.onAuthStateChanged(() => { cancelar(); resolve(); }, reject);
  });
  if (auth.currentUser) {
    if (!registro) await mostrarSesion(auth.currentUser);
    else if (!(await perfil(auth.currentUser)).exists) modoPerfil();
    else { location.replace('login.html'); return; }
  } else if (!registro && new URLSearchParams(location.search).get('alta') === 'ok') {
    estado.textContent = 'Cuenta creada. Ya puedes iniciar sesión.';
  }
  enviar.disabled = false;
}
iniciar().catch(() => { estado.textContent = 'El servicio de cuentas no está disponible. Comprueba la conexión y recarga la página.'; });
