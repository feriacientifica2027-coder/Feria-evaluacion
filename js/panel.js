
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * PANEL PRINCIPAL - INTEGRACIÓN
 * Archivo: js/panel.js
 ***************************************************************/

(() => {
  "use strict";

  const PANEL = {
    inicializado: false,
    seccionActual: "inicio",
    usuario: null,

    iniciar() {
      if (this.inicializado) return;
      this.inicializado = true;

      this.conectarNavegacion();
      this.conectarEventos();
      this.verificarAcceso();
    },

    async verificarAcceso() {
      try {
        if (!window.EVAL_AUTH) {
          this.mensaje("No se encuentra el módulo de autenticación.", true);
          return;
        }

        const token = EVAL_AUTH.obtenerToken();

        if (!token) {
          window.location.href = "login.html";
          return;
        }

        const respuesta = await EVAL_API.consultarSesion(token);

        if (!respuesta || !respuesta.correcto ||
            !respuesta.autenticado) {
          EVAL_AUTH.eliminarToken();
          window.location.href = "login.html";
          return;
        }

        this.usuario = respuesta.usuario || {};
        this.mostrarUsuario();
        this.aplicarPermisos();
        this.mostrarSeccion("inicio");

      } catch (error) {
        console.error("Error de sesión:", error);
        this.mensaje("No fue posible verificar la sesión.", true);
      }
    },

    mostrarUsuario() {
      const u = this.usuario || {};

      this.texto("usuario-nombre", u.nombre || "Usuario");
      this.texto("usuario-correo", u.correo || "");
      this.texto("usuario-rol", u.rol || "Sin rol");
    },

    texto(id, valor) {
      const elemento = document.getElementById(id);
      if (elemento) elemento.textContent = valor;
    },

    aplicarPermisos() {
      const rol = this.usuario?.rol || "";

      const permisos = {
        evaluador: [
          "inicio", "proyectos", "evaluaciones", "horario"
        ],
        evaluador_universal: [
          "inicio", "proyectos", "horario", "asistencia",
          "resultados"
        ],
        administrador_evaluacion: [
          "inicio", "proyectos", "evaluaciones", "horario",
          "asistencia", "administracion", "resultados"
        ],
        administrador_principal: [
          "inicio", "proyectos", "evaluaciones", "horario",
          "asistencia", "administracion", "resultados"
        ]
      };

      const permitidas = permisos[rol] || ["inicio"];

      document.querySelectorAll("[data-navegar]").forEach(el => {
        const destino = el.dataset.navegar;

        el.hidden = !permitidas.includes(destino);
      });

      document.querySelectorAll("[data-seccion-panel]").forEach(el => {
        const destino = el.dataset.seccionPanel;

        el.hidden = !permitidas.includes(destino);
      });
    },

    conectarNavegacion() {
      document.querySelectorAll("[data-navegar]").forEach(el => {
        el.addEventListener("click", () => {
          const destino = el.dataset.navegar;
          this.mostrarSeccion(destino);
        });
      });
    },

    conectarEventos() {
      document.addEventListener("eval:seccion-cambiada", event => {
        const seccion = event.detail?.seccion;
        if (seccion) this.cargarSeccion(seccion);
      });
    },

    mostrarSeccion(nombre) {
      const secciones = document.querySelectorAll(
        "[data-seccion-panel]"
      );

      let existe = false;

      secciones.forEach(seccion => {
        const activa = seccion.dataset.seccionPanel === nombre;

        seccion.hidden = !activa;
        if (activa) existe = true;
      });

      if (!existe) {
        nombre = "inicio";
        secciones.forEach(seccion => {
          seccion.hidden = seccion.dataset.seccionPanel !== "inicio";
        });
      }

      this.seccionActual = nombre;

      document.querySelectorAll("[data-navegar]").forEach(el => {
        el.classList.toggle(
          "activo",
          el.dataset.navegar === nombre
        );
      });

      document.dispatchEvent(
        new CustomEvent("eval:seccion-cambiada", {
          detail: { seccion: nombre }
        })
      );
    },

    cargarSeccion(nombre) {
      if (window.EVAL_CARGA) {
        EVAL_CARGA.cargar(nombre);
      }
    },

    mensaje(texto, error = false) {
      const elemento = document.getElementById("panel-mensaje");

      if (elemento) {
        elemento.textContent = texto;
        elemento.hidden = false;
        elemento.classList.toggle("error", error);
      } else {
        console.warn(texto);
      }
    },

    async cerrarSesion() {
      try {
        if (window.EVAL_AUTH) {
          await EVAL_AUTH.cerrarSesion();
        }
      } catch (error) {
        console.error(error);
      }

      window.location.href = "login.html";
    }
  };

  window.EVAL_PANEL = PANEL;

  document.addEventListener("DOMContentLoaded", () => {
    PANEL.iniciar();
  });

})();
