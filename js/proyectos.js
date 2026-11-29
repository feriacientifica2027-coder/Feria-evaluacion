
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * MÓDULO DE PROYECTOS
 *
 * Frontend - Feria-evaluacion
 *
 * Funciones:
 * - Consultar proyectos
 * - Consultar expediente
 * - Filtrar proyectos
 * - Mostrar proyectos
 *
 * Permisos y datos sensibles: backend.
 ***************************************************************/

window.EVAL_PROYECTOS = (() => {

  "use strict";

  const API = window.EVAL_API;
  const AUTH = window.EVAL_AUTH;

  /* ============================================================
     UTILIDADES
  ============================================================ */

  function token() {

    if (AUTH && typeof AUTH.obtenerToken === "function") {
      return AUTH.obtenerToken();
    }

    return sessionStorage.getItem("eval_token");

  }

  function validarSesion() {

    const t = token();

    if (!t) {
      throw new Error("Sesión no disponible.");
    }

    return t;

  }

  function normalizar(valor) {
    return String(valor ?? "").trim();
  }

  function validarRespuesta(respuesta) {

    if (!respuesta || typeof respuesta !== "object") {
      throw new Error("Respuesta inválida del servidor.");
    }

    if (respuesta.correcto !== true) {
      throw new Error(
        respuesta.mensaje || "La operación no fue autorizada."
      );
    }

    return respuesta;

  }

  /* ============================================================
     CONSULTAR PROYECTOS
  ============================================================ */

  async function consultar(filtros = {}) {

    const t = validarSesion();

    const payload = {
      accion: "consultar_proyectos",
      token: t,
      filtros: {
        categoria: normalizar(filtros.categoria),
        estado: normalizar(filtros.estado),
        busqueda: normalizar(filtros.busqueda)
      }
    };

    try {

      const respuesta = await API.solicitar(payload);

      validarRespuesta(respuesta);

      return {
        correcto: true,
        proyectos: Array.isArray(respuesta.proyectos)
          ? respuesta.proyectos
          : []
      };

    } catch (error) {

      console.error("Error consultando proyectos:", error);

      return {
        correcto: false,
        proyectos: [],
        mensaje: error.message ||
          "No se pudieron cargar los proyectos."
      };

    }

  }

  /* ============================================================
     CONSULTAR EXPEDIENTE
  ============================================================ */

  async function consultarExpediente(proyectoId) {

    const t = validarSesion();

    proyectoId = normalizar(proyectoId);

    if (!proyectoId) {
      throw new Error("Falta el ID del proyecto.");
    }

    try {

      const respuesta = await API.solicitar({

        accion: "consultar_expediente",
        token: t,
        proyecto_id: proyectoId

      });

      validarRespuesta(respuesta);

      return respuesta;

    } catch (error) {

      console.error("Error consultando expediente:", error);

      return {
        correcto: false,
        mensaje: error.message ||
          "No se pudo consultar el expediente."
      };

    }

  }

  /* ============================================================
     FILTRAR PROYECTOS LOCALMENTE
  ============================================================ */

  function filtrar(proyectos, texto) {

    if (!Array.isArray(proyectos)) {
      return [];
    }

    texto = normalizar(texto).toLowerCase();

    if (!texto) {
      return proyectos.slice();
    }

    return proyectos.filter(proyecto => {

      const campos = [
        proyecto.codigo,
        proyecto.nombre,
        proyecto.titulo,
        proyecto.categoria,
        proyecto.area,
        proyecto.integrantes
      ];

      return campos.some(campo => {

        if (Array.isArray(campo)) {
          return campo.some(valor =>
            normalizar(valor).toLowerCase().includes(texto)
          );
        }

        return normalizar(campo)
          .toLowerCase()
          .includes(texto);

      });

    });

  }

  /* ============================================================
     MOSTRAR PROYECTOS
  ============================================================ */

  function mostrar(proyectos, contenedor) {

    if (typeof contenedor === "string") {
      contenedor = document.querySelector(contenedor);
    }

    if (!contenedor) {
      throw new Error("Contenedor no encontrado.");
    }

    contenedor.replaceChildren();

    if (!Array.isArray(proyectos) || proyectos.length === 0) {

      const mensaje = document.createElement("p");

      mensaje.textContent = "No hay proyectos disponibles.";

      contenedor.appendChild(mensaje);

      return;

    }

    proyectos.forEach(proyecto => {

      const tarjeta = document.createElement("article");

      tarjeta.className = "panel-card";

      const titulo = document.createElement("h3");

      titulo.textContent =
        proyecto.titulo ||
        proyecto.nombre ||
        "Proyecto sin título";

      const codigo = document.createElement("p");

      codigo.textContent =
        "Código: " + normalizar(proyecto.codigo || proyecto.id);

      const categoria = document.createElement("p");

      categoria.textContent =
        "Categoría: " + normalizar(proyecto.categoria || "Sin categoría");

      const boton = document.createElement("button");

      boton.type = "button";
      boton.textContent = "Consultar expediente";

      boton.addEventListener("click", async () => {

        boton.disabled = true;

        try {

          const id = proyecto.proyecto_id || proyecto.id;

          const respuesta = await consultarExpediente(id);

          if (!respuesta.correcto) {

            alert(
              respuesta.mensaje ||
              "No se pudo consultar el expediente."
            );

            return;

          }

          document.dispatchEvent(
            new CustomEvent("eval:expediente-cargado", {
              detail: respuesta
            })
          );

        } finally {

          boton.disabled = false;

        }

      });

      tarjeta.appendChild(titulo);
      tarjeta.appendChild(codigo);
      tarjeta.appendChild(categoria);
      tarjeta.appendChild(boton);

      contenedor.appendChild(tarjeta);

    });

  }

  /* ============================================================
     API PÚBLICA
  ============================================================ */

  return Object.freeze({

    consultar,
    consultarExpediente,
    filtrar,
    mostrar

  });

})();
