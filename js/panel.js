
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * PANEL PRINCIPAL
 * Frontend - Feria-evaluacion
 *
 * Funciones:
 * - Verificar sesión
 * - Mostrar usuario
 * - Gestionar navegación
 * - Cerrar sesión
 * - Gestionar secciones del panel
 * - Preparar conexión con backend
 ***************************************************************/

window.EVAL_PANEL = (() => {

  "use strict";

  const AUTH = window.EVAL_AUTH;
  const API = window.EVAL_API;

  /* ============================================================
     ESTADO
  ============================================================ */

  let usuarioActual = null;
  let seccionActual = "inicio";
  let inicializado = false;

  /* ============================================================
     UTILIDADES
  ============================================================ */

  function elemento(selector) {
    return document.querySelector(selector);
  }

  function elementos(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function textoSeguro(valor) {
    return String(valor ?? "").trim();
  }

  function mostrarMensaje(mensaje, tipo = "info") {

    let contenedor = elemento("#panel-mensaje");

    if (!contenedor) {

      contenedor = document.createElement("div");
      contenedor.id = "panel-mensaje";

      const panel = elemento("main") || document.body;

      panel.prepend(contenedor);

    }

    contenedor.textContent = mensaje;
    contenedor.dataset.tipo = tipo;
    contenedor.style.display = "block";

  }

  function ocultarMensaje() {

    const contenedor = elemento("#panel-mensaje");

    if (contenedor) {
      contenedor.style.display = "none";
    }

  }

  /* ============================================================
     SESIÓN
  ============================================================ */

  async function verificarSesion() {

    if (!AUTH || typeof AUTH.verificarSesion !== "function") {
      redirigirLogin();
      return false;
    }

    try {

      const respuesta = await AUTH.verificarSesion();

      if (
        !respuesta ||
        respuesta.correcto !== true ||
        respuesta.autenticado !== true
      ) {

        redirigirLogin();
        return false;

      }

      usuarioActual = respuesta.usuario || null;

      if (!usuarioActual) {

        redirigirLogin();
        return false;

      }

      mostrarUsuario(usuarioActual);

      return true;

    } catch (error) {

      console.error("Error verificando sesión:", error);

      redirigirLogin();

      return false;

    }

  }

  function redirigirLogin() {

    if (typeof AUTH?.eliminarToken === "function") {
      AUTH.eliminarToken();
    }

    window.location.replace("login.html");

  }

  /* ============================================================
     USUARIO
  ============================================================ */

  function mostrarUsuario(usuario) {

    if (!usuario) return;

    const nombre =
      usuario.nombre ||
      usuario.displayName ||
      usuario.email ||
      "Usuario";

    const correo =
      usuario.email ||
      "";

    const rol =
      usuario.rol ||
      usuario.role ||
      "Sin rol";

    const nombreElementos = elementos(
      "[data-usuario-nombre], #usuario-nombre"
    );

    const correoElementos = elementos(
      "[data-usuario-correo], #usuario-correo"
    );

    const rolElementos = elementos(
      "[data-usuario-rol], #usuario-rol"
    );

    nombreElementos.forEach(el => {
      el.textContent = nombre;
    });

    correoElementos.forEach(el => {
      el.textContent = correo;
    });

    rolElementos.forEach(el => {
      el.textContent = rol;
    });

  }

  /* ============================================================
     NAVEGACIÓN
  ============================================================ */

  function cambiarSeccion(nombre) {

    nombre = textoSeguro(nombre).toLowerCase();

    if (!nombre) return;

    ocultarMensaje();

    seccionActual = nombre;

    /*
     * Secciones que utilizan data-seccion-panel.
     */

    elementos("[data-seccion-panel]").forEach(seccion => {

      const activa =
        seccion.dataset.seccionPanel.toLowerCase() === nombre;

      seccion.hidden = !activa;

      seccion.classList.toggle("activa", activa);

    });

    /*
     * Navegación con data-navegar.
     */

    elementos("[data-navegar]").forEach(boton => {

      const activa =
        boton.dataset.navegar.toLowerCase() === nombre;

      boton.classList.toggle("activa", activa);

      boton.setAttribute(
        "aria-current",
        activa ? "page" : "false"
      );

    });

    /*
     * Compatibilidad con secciones por ID.
     */

    const seccionesCompatibles = [
      "inicio",
      "proyectos",
      "evaluaciones",
      "horario",
      "asistencia",
      "administracion",
      "resultados"
    ];

    seccionesCompatibles.forEach(id => {

      const seccion = document.getElementById(id);

      if (
        seccion &&
        !seccion.hasAttribute("data-seccion-panel")
      ) {

        seccion.hidden = id !== nombre;

      }

    });

    document.dispatchEvent(
      new CustomEvent("eval:seccion-cambiada", {
        detail: {
          seccion: nombre
        }
      })
    );

  }

  /* ============================================================
     NAVEGACIÓN EVENTOS
  ============================================================ */

  function configurarNavegacion() {

    elementos("[data-navegar]").forEach(boton => {

      boton.addEventListener("click", event => {

        event.preventDefault();

        cambiarSeccion(
          boton.dataset.navegar
        );

      });

    });

    /*
     * Compatibilidad con botones de navegación
     * que utilizan data-seccion.
     */

    elementos("[data-seccion]").forEach(boton => {

      boton.addEventListener("click", event => {

        event.preventDefault();

        cambiarSeccion(
          boton.dataset.seccion
        );

      });

    });

  }

  /* ============================================================
     CERRAR SESIÓN
  ============================================================ */

  async function cerrarSesion() {

    const botones = elementos(
      "[data-cerrar-sesion], #cerrar-sesion"
    );

    botones.forEach(boton => {
      boton.disabled = true;
    });

    try {

      if (AUTH && typeof AUTH.cerrarSesion === "function") {
        await AUTH.cerrarSesion();
      } else if (API) {

        const token = sessionStorage.getItem("eval_token");

        if (token) {

          await API.cerrarSesion(token);

        }

      }

    } catch (error) {

      console.error("Error cerrando sesión:", error);

    } finally {

      if (AUTH && typeof AUTH.eliminarToken === "function") {
        AUTH.eliminarToken();
      } else {
        sessionStorage.removeItem("eval_token");
      }

      window.location.replace("login.html");

    }

  }

  function configurarCerrarSesion() {

    elementos("[data-cerrar-sesion], #cerrar-sesion")
      .forEach(boton => {

        boton.addEventListener("click", event => {

          event.preventDefault();

          cerrarSesion();

        });

      });

  }

  /* ============================================================
     CARGA INICIAL
  ============================================================ */

  async function iniciar() {

    if (inicializado) return;

    inicializado = true;

    mostrarMensaje(
      "Verificando sesión...",
      "info"
    );

    const autenticado = await verificarSesion();

    if (!autenticado) return;

    ocultarMensaje();

    configurarNavegacion();

    configurarCerrarSesion();

    cambiarSeccion("inicio");

    document.dispatchEvent(
      new CustomEvent("eval:panel-iniciado", {
        detail: {
          usuario: usuarioActual
        }
      })
    );

  }

  /* ============================================================
     API PÚBLICA
  ============================================================ */

  return Object.freeze({

    iniciar,
    verificarSesion,
    cambiarSeccion,
    cerrarSesion,
    mostrarUsuario,

    obtenerUsuario: () => usuarioActual,

    obtenerSeccion: () => seccionActual

  });

})();

/* ==============================================================
   ARRANQUE
============================================================== */

document.addEventListener("DOMContentLoaded", () => {

  window.EVAL_PANEL.iniciar();

});
