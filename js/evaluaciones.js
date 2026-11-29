
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * MÓDULO DE EVALUACIONES
 * Frontend - Feria-evaluacion
 *
 * Funciones:
 * - Validación de rúbricas
 * - Gestión de borradores
 * - Preparación de envío
 * - Consulta de evaluaciones
 * - Comunicación con API
 * - Control de puntuaciones
 *
 * La autorización definitiva depende del backend.
 ***************************************************************/

window.EVAL_EVALUACIONES = (() => {

  "use strict";

  const API = window.EVAL_API;
  const AUTH = window.EVAL_AUTH;
  const CONFIG = window.EVAL_CONFIG;

  if (!API || !CONFIG) {
    console.error("No se han cargado correctamente los módulos base.");
  }

  /* ============================================================
     CONSTANTES
  ============================================================ */

  const ESTADOS = Object.freeze({
    PENDIENTE: "Pendiente",
    EN_PROGRESO: "En progreso",
    ENVIADA: "Enviada",
    CORRECCION_AUTORIZADA: "Corrección autorizada"
  });

  /*
   * Escala provisional.
   * La rúbrica oficial se cargará desde el backend.
   * No usar esta escala como rúbrica definitiva.
   */

  const ESCALA = {
    minimo: 0,
    maximo: 100
  };

  /* ============================================================
     UTILIDADES
  ============================================================ */

  function obtenerToken() {
    if (AUTH && typeof AUTH.obtenerToken === "function") {
      return AUTH.obtenerToken();
    }

    return sessionStorage.getItem("eval_token");
  }

  function validarToken() {
    const token = obtenerToken();

    if (!token) {
      throw new Error("No hay una sesión activa.");
    }

    return token;
  }

  function validarObjeto(objeto) {
    return (
      objeto !== null &&
      typeof objeto === "object" &&
      !Array.isArray(objeto)
    );
  }

  function limpiarTexto(valor) {
    return String(valor ?? "").trim();
  }

  /* ============================================================
     VALIDACIÓN DE PUNTUACIONES
  ============================================================ */

  function validarPuntuacion(valor, minimo = 0, maximo = 100) {

    if (valor === "" || valor === null || valor === undefined) {
      return {
        valido: false,
        mensaje: "La puntuación es obligatoria."
      };
    }

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
      return {
        valido: false,
        mensaje: "La puntuación debe ser numérica."
      };
    }

    if (numero < minimo || numero > maximo) {
      return {
        valido: false,
        mensaje: `La puntuación debe estar entre ${minimo} y ${maximo}.`
      };
    }

    return {
      valido: true,
      valor: numero
    };
  }

  /* ============================================================
     VALIDACIÓN DE RÚBRICA
  ============================================================ */

  function validarRubrica(criterios) {

    if (!Array.isArray(criterios) || criterios.length === 0) {
      return {
        valido: false,
        errores: ["No se ha cargado la rúbrica."]
      };
    }

    const errores = [];

    criterios.forEach((criterio, indice) => {

      if (!validarObjeto(criterio)) {
        errores.push(`Criterio ${indice + 1} inválido.`);
        return;
      }

      const nombre = limpiarTexto(
        criterio.nombre || criterio.criterio
      );

      if (!nombre) {
        errores.push(`El criterio ${indice + 1} no tiene nombre.`);
      }

      const puntuacion = validarPuntuacion(
        criterio.puntuacion,
        criterio.minimo ?? ESCALA.minimo,
        criterio.maximo ?? ESCALA.maximo
      );

      if (!puntuacion.valido) {
        errores.push(
          `Criterio ${indice + 1}: ${puntuacion.mensaje}`
        );
      }

    });

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /* ============================================================
     VALIDACIÓN DE EVALUACIÓN
  ============================================================ */

  function validarEvaluacion(datos, modo = "borrador") {

    const errores = [];

    if (!validarObjeto(datos)) {
      return {
        valido: false,
        errores: ["Los datos de evaluación son inválidos."]
      };
    }

    if (!limpiarTexto(datos.proyecto_id)) {
      errores.push("Falta el identificador del proyecto.");
    }

    if (!limpiarTexto(datos.evaluador_id)) {
      errores.push("Falta el identificador del evaluador.");
    }

    if (!Array.isArray(datos.criterios) ||
        datos.criterios.length === 0) {

      errores.push("No se ha cargado la rúbrica.");

    } else {

      const resultadoRubrica = validarRubrica(datos.criterios);

      errores.push(...resultadoRubrica.errores);

    }

    /*
     * Para enviar una evaluación también se exige
     * la observación general.
     */

    if (modo === "envio") {

      if (!limpiarTexto(datos.observaciones)) {
        errores.push(
          "Debe completar las observaciones generales."
        );
      }

      if (datos.confirmacion === true) {
        // Confirmación opcional del usuario.
      } else {
        errores.push(
          "Debe confirmar que revisó la evaluación."
        );
      }

    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /* ============================================================
     CALCULAR PUNTUACIÓN
  ============================================================ */

  function calcularTotal(criterios) {

    if (!Array.isArray(criterios)) {
      throw new Error("La rúbrica no es válida.");
    }

    const validacion = validarRubrica(criterios);

    if (!validacion.valido) {
      throw new Error(validacion.errores.join(" "));
    }

    return criterios.reduce((total, criterio) => {

      return total + Number(criterio.puntuacion);

    }, 0);
  }

  /* ============================================================
     PREPARAR DATOS
  ============================================================ */

  function prepararDatos(datos) {

    if (!validarObjeto(datos)) {
      throw new Error("Los datos son inválidos.");
    }

    return {
      proyecto_id: limpiarTexto(datos.proyecto_id),
      evaluador_id: limpiarTexto(datos.evaluador_id),
      criterios: datos.criterios.map(criterio => ({
        criterio_id: limpiarTexto(criterio.criterio_id),
        nombre: limpiarTexto(
          criterio.nombre || criterio.criterio
        ),
        puntuacion: Number(criterio.puntuacion),
        minimo: criterio.minimo ?? 0,
        maximo: criterio.maximo ?? 100,
        comentario: limpiarTexto(criterio.comentario)
      })),
      observaciones: limpiarTexto(datos.observaciones),
      confirmacion: datos.confirmacion === true,
      total: calcularTotal(datos.criterios),
      fecha_local: new Date().toISOString()
    };
  }

  /* ============================================================
     GUARDAR BORRADOR
  ============================================================ */

  async function guardarBorrador(datos) {

    validarToken();

    const validacion = validarEvaluacion(datos, "borrador");

    if (!validacion.valido) {
      return {
        correcto: false,
        errores: validacion.errores
      };
    }

    const payload = prepararDatos(datos);

    payload.accion = "guardar_borrador_evaluacion";
    payload.token = obtenerToken();

    try {

      const respuesta = await API.solicitar(payload);

      return respuesta;

    } catch (error) {

      console.error("Error al guardar borrador:", error);

      return {
        correcto: false,
        mensaje: "No se pudo guardar el borrador."
      };

    }
  }

  /* ============================================================
     ENVIAR EVALUACIÓN
  ============================================================ */

  async function enviarEvaluacion(datos) {

    validarToken();

    const validacion = validarEvaluacion(datos, "envio");

    if (!validacion.valido) {
      return {
        correcto: false,
        errores: validacion.errores
      };
    }

    const payload = prepararDatos(datos);

    payload.accion = "enviar_evaluacion";
    payload.token = obtenerToken();

    /*
     * El backend deberá comprobar:
     * - Evaluador autenticado
     * - Proyecto asignado
     * - Evaluación habilitada
     * - Estado actual
     * - Permisos
     * - Rúbrica oficial
     * - Autorización de corrección, si corresponde
     */

    try {

      const respuesta = await API.solicitar(payload);

      return respuesta;

    } catch (error) {

      console.error("Error al enviar evaluación:", error);

      return {
        correcto: false,
        mensaje: "No se pudo enviar la evaluación."
      };

    }
  }

  /* ============================================================
     CONSULTAR EVALUACIONES
  ============================================================ */

  async function consultarEvaluaciones(proyectoId = "") {

    validarToken();

    const payload = {
      accion: "consultar_evaluaciones",
      token: obtenerToken(),
      proyecto_id: limpiarTexto(proyectoId)
    };

    try {

      return await API.solicitar(payload);

    } catch (error) {

      console.error("Error al consultar evaluaciones:", error);

      return {
        correcto: false,
        mensaje: "No se pudieron consultar las evaluaciones."
      };

    }
  }

  /* ============================================================
     CONSULTAR EVALUACIÓN INDIVIDUAL
  ============================================================ */

  async function consultarEvaluacion(id) {

    validarToken();

    if (!limpiarTexto(id)) {
      throw new Error("El identificador es obligatorio.");
    }

    const payload = {
      accion: "consultar_evaluacion",
      token: obtenerToken(),
      evaluacion_id: limpiarTexto(id)
    };

    try {

      return await API.solicitar(payload);

    } catch (error) {

      console.error("Error al consultar evaluación:", error);

      return {
        correcto: false,
        mensaje: "No se pudo consultar la evaluación."
      };

    }
  }

  /* ============================================================
     CONSULTAR ESTADO
  ============================================================ */

  function obtenerEstados() {
    return { ...ESTADOS };
  }

  /* ============================================================
     API PÚBLICA
  ============================================================ */

  return Object.freeze({

    validarPuntuacion,
    validarRubrica,
    validarEvaluacion,
    calcularTotal,
    prepararDatos,

    guardarBorrador,
    enviarEvaluacion,

    consultarEvaluaciones,
    consultarEvaluacion,

    obtenerEstados

  });

})();
