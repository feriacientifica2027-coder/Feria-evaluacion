
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * MÓDULO DE ASISTENCIA
 *
 * Frontend - Feria-evaluacion
 *
 * Funciones:
 * - Consultar asistencia
 * - Preparar registro de presentadores
 * - Validar selección
 * - Enviar registro al backend
 *
 * Los permisos y validaciones definitivas
 * corresponden al backend.
 ***************************************************************/

window.EVAL_ASISTENCIA = (() => {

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

  function texto(valor) {

    return String(valor ?? "").trim();

  }

  /* ============================================================
     VALIDAR PRESENTADORES
  ============================================================ */

  function validarPresentadores(presentadores) {

    const errores = [];

    if (!Array.isArray(presentadores)) {

      return {

        valido: false,

        errores: [
          "La selección de presentadores no es válida."
        ]

      };

    }

    if (presentadores.length !== 3) {

      errores.push(
        "Debe seleccionar exactamente tres presentadores."
      );

    }

    const ids = presentadores.map(persona =>
      texto(persona.integrante_id || persona.id)
    );

    if (ids.some(id => !id)) {

      errores.push(
        "Todos los presentadores deben tener un identificador."
      );

    }

    if (new Set(ids).size !== ids.length) {

      errores.push(
        "No se puede seleccionar al mismo integrante varias veces."
      );

    }

    presentadores.forEach((persona, indice) => {

      if (!texto(persona.nombre)) {

        errores.push(
          `El presentador ${indice + 1} no tiene nombre.`
        );

      }

    });

    return {

      valido: errores.length === 0,
      errores

    };

  }

  /* ============================================================
     PREPARAR REGISTRO
  ============================================================ */

  function prepararRegistro(datos) {

    if (!datos || typeof datos !== "object") {
      throw new Error("Los datos del registro son inválidos.");
    }

    const validacion = validarPresentadores(
      datos.presentadores
    );

    if (!validacion.valido) {

      throw new Error(
        validacion.errores.join(" ")
      );

    }

    if (!datos.lider_verificado) {

      throw new Error(
        "Debe confirmar la verificación del líder del proyecto."
      );

    }

    if (!texto(datos.proyecto_id)) {

      throw new Error(
        "Falta el identificador del proyecto."
      );

    }

    return {

      proyecto_id: texto(datos.proyecto_id),

      presentadores: datos.presentadores.map(persona => ({
        integrante_id: texto(
          persona.integrante_id || persona.id
        ),
        nombre: texto(persona.nombre)
      })),

      lider_verificado: true,

      observaciones: texto(datos.observaciones)

    };

  }

  /* ============================================================
     CONSULTAR ASISTENCIA
  ============================================================ */

  async function consultar(filtros = {}) {

    const token = exigirToken();

    const payload = {

      accion: "consultar_asistencia",
      token,

      filtros: {

        proyecto_id: texto(filtros.proyecto_id),
        fecha: texto(filtros.fecha)

      }

    };

    try {

      const respuesta = await API.solicitar(payload);

      if (!respuesta || respuesta.correcto !== true) {

        throw new Error(
          respuesta?.mensaje ||
          "No fue posible consultar la asistencia."
        );

      }

      return {

        correcto: true,

        registros: Array.isArray(respuesta.registros)
          ? respuesta.registros
          : []

      };

    } catch (error) {

      console.error("Error consultando asistencia:", error);

      return {

        correcto: false,
        registros: [],
        mensaje: error.message ||
          "No se pudo consultar la asistencia."

      };

    }

  }

  /* ============================================================
     REGISTRAR ASISTENCIA
  ============================================================ */

  async function registrar(datos) {

    const token = exigirToken();

    let registro;

    try {

      registro = prepararRegistro(datos);

    } catch (error) {

      return {

        correcto: false,
        errores: [error.message]

      };

    }

    const payload = {

      accion: "registrar_asistencia",
      token,

      registro

    };

    try {

      const respuesta = await API.solicitar(payload);

      if (!respuesta || respuesta.correcto !== true) {

        return {

          correcto: false,

          mensaje: respuesta?.mensaje ||
            "El servidor no autorizó el registro."

        };

      }

      return respuesta;

    } catch (error) {

      console.error("Error registrando asistencia:", error);

      return {

        correcto: false,

        mensaje: error.message ||
          "No se pudo registrar la asistencia."

      };

    }

  }

  /* ============================================================
     MOSTRAR REGISTROS
  ============================================================ */

  function mostrar(registros, contenedor) {

    if (typeof contenedor === "string") {
      contenedor = document.querySelector(contenedor);
    }

    if (!contenedor) {
      throw new Error("Contenedor no encontrado.");
    }

    contenedor.replaceChildren();

    if (!Array.isArray(registros) || registros.length === 0) {

      const mensaje = document.createElement("p");

      mensaje.textContent =
        "No hay registros de asistencia.";

      contenedor.appendChild(mensaje);

      return;

    }

    const tabla = document.createElement("table");

    const encabezado = document.createElement("thead");

    const filaEncabezado = document.createElement("tr");

    [
      "Proyecto",
      "Presentadores",
      "Estado",
      "Registro"
    ].forEach(valor => {

      const th = document.createElement("th");

      th.textContent = valor;

      filaEncabezado.appendChild(th);

    });

    encabezado.appendChild(filaEncabezado);

    const cuerpo = document.createElement("tbody");

    registros.forEach(registro => {

      const fila = document.createElement("tr");

      const proyecto = document.createElement("td");

      proyecto.textContent =
        registro.proyecto_id || "";

      const integrantes = document.createElement("td");

      const nombres = Array.isArray(registro.presentadores)
        ? registro.presentadores.map(persona =>
            texto(persona.nombre)
          ).join(", ")
        : "";

      integrantes.textContent = nombres;

      const estado = document.createElement("td");

      estado.textContent =
        registro.estado || "Registrado";

      const fecha = document.createElement("td");

      fecha.textContent =
        registro.fecha_registro || "";

      fila.appendChild(proyecto);
      fila.appendChild(integrantes);
      fila.appendChild(estado);
      fila.appendChild(fecha);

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
     API PÚBLICA
  ============================================================ */

  return Object.freeze({

    validarPresentadores,
    prepararRegistro,
    consultar,
    registrar,
    mostrar

  });

})();
