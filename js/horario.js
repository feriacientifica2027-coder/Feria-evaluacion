
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * MÓDULO DE HORARIOS
 *
 * Frontend - Feria-evaluacion
 *
 * Funciones:
 * - Consultar horario personal
 * - Consultar horarios autorizados
 * - Ordenar sesiones
 * - Mostrar horario
 *
 * La planificación definitiva depende del backend.
 ***************************************************************/

window.EVAL_HORARIO = (() => {

  "use strict";

  const API = window.EVAL_API;
  const AUTH = window.EVAL_AUTH;

  /* ============================================================
     UTILIDADES
  ============================================================ */

  function obtenerToken() {

    if (AUTH && typeof AUTH.obtenerToken === "function") {
      return AUTH.obtenerToken();
    }

    return sessionStorage.getItem("eval_token");

  }

  function exigirToken() {

    const token = obtenerToken();

    if (!token) {
      throw new Error("Sesión no disponible.");
    }

    return token;

  }

  function validarRespuesta(respuesta) {

    if (!respuesta || respuesta.correcto !== true) {
      throw new Error(
        respuesta?.mensaje ||
        "No fue posible obtener los horarios."
      );
    }

    return respuesta;

  }

  /* ============================================================
     CONSULTAR HORARIO
  ============================================================ */

  async function consultarHorario(filtros = {}) {

    const token = exigirToken();

    const payload = {

      accion: "consultar_horario",
      token,

      filtros: {
        fecha: String(filtros.fecha ?? "").trim(),
        evaluador_id: String(
          filtros.evaluador_id ?? ""
        ).trim(),
        proyecto_id: String(
          filtros.proyecto_id ?? ""
        ).trim()
      }

    };

    try {

      const respuesta = await API.solicitar(payload);

      validarRespuesta(respuesta);

      return {

        correcto: true,

        horarios: Array.isArray(respuesta.horarios)
          ? respuesta.horarios
          : []

      };

    } catch (error) {

      console.error("Error consultando horario:", error);

      return {

        correcto: false,
        horarios: [],
        mensaje: error.message ||
          "No se pudo consultar el horario."

      };

    }

  }

  /* ============================================================
     ORDENAR HORARIOS
  ============================================================ */

  function ordenar(horarios) {

    if (!Array.isArray(horarios)) {
      return [];
    }

    return horarios.slice().sort((a, b) => {

      const fechaA = String(
        a.fecha || ""
      );

      const fechaB = String(
        b.fecha || ""
      );

      if (fechaA !== fechaB) {
        return fechaA.localeCompare(fechaB);
      }

      return String(a.hora_inicio || "")
        .localeCompare(String(b.hora_inicio || ""));

    });

  }

  /* ============================================================
     MOSTRAR HORARIO
  ============================================================ */

  function mostrar(horarios, contenedor) {

    if (typeof contenedor === "string") {
      contenedor = document.querySelector(contenedor);
    }

    if (!contenedor) {
      throw new Error("Contenedor no encontrado.");
    }

    contenedor.replaceChildren();

    horarios = ordenar(horarios);

    if (!horarios.length) {

      const mensaje = document.createElement("p");

      mensaje.textContent =
        "No hay horarios disponibles.";

      contenedor.appendChild(mensaje);

      return;

    }

    const tabla = document.createElement("table");

    const encabezado = document.createElement("thead");

    const filaEncabezado = document.createElement("tr");

    [
      "Fecha",
      "Inicio",
      "Final",
      "Proyecto",
      "Ubicación",
      "Estado"
    ].forEach(texto => {

      const th = document.createElement("th");

      th.textContent = texto;

      filaEncabezado.appendChild(th);

    });

    encabezado.appendChild(filaEncabezado);

    const cuerpo = document.createElement("tbody");

    horarios.forEach(item => {

      const fila = document.createElement("tr");

      const valores = [

        item.fecha || "",
        item.hora_inicio || "",
        item.hora_fin || "",
        item.proyecto_nombre || item.proyecto_id || "",
        item.ubicacion || item.stand || "",
        item.estado || "Pendiente"

      ];

      valores.forEach(valor => {

        const celda = document.createElement("td");

        celda.textContent = String(valor);

        fila.appendChild(celda);

      });

      cuerpo.appendChild(fila);

    });

    tabla.appendChild(encabezado);
    tabla.appendChild(cuerpo);

    const wrapper = document.createElement("div");

    wrapper.className = "panel-table-wrapper";

    wrapper.appendChild(tabla);

    contenedor.appendChild(wrapper);

  }

  /* ============================================================
     CONSULTAR Y MOSTRAR
  ============================================================ */

  async function cargar(contenedor, filtros = {}) {

    const resultado = await consultarHorario(filtros);

    if (!resultado.correcto) {

      if (typeof contenedor === "string") {
        contenedor = document.querySelector(contenedor);
      }

      if (contenedor) {

        contenedor.replaceChildren();

        const mensaje = document.createElement("p");

        mensaje.textContent = resultado.mensaje;

        contenedor.appendChild(mensaje);

      }

      return resultado;

    }

    mostrar(resultado.horarios, contenedor);

    return resultado;

  }

  /* ============================================================
     API PÚBLICA
  ============================================================ */

  return Object.freeze({

    consultarHorario,
    ordenar,
    mostrar,
    cargar

  });

})();
