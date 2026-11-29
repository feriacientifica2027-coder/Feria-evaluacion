
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * CONFIGURACIÓN GENERAL DEL FRONTEND
 * Archivo: js/config.js
 ***************************************************************/

(function () {
  "use strict";

  const CONFIG = Object.freeze({
    SISTEMA: "Feria Científica 2027 - Evaluación",
    INSTITUCION: "Instituto Benigno Jiménez Garay",
    EDICION: 2027,
    ZONA_HORARIA: "America/Panama",

    /*
     * URL del backend de Google Apps Script.
     * La añadiremos cuando terminemos la configuración
     * del backend independiente.
     */
    API_URL: "",

    /*
     * Cliente OAuth de Google.
     * Aquí colocaremos el ID de cliente público cuando
     * conectemos el inicio de sesión.
     *
     * Nunca colocar secretos OAuth en este archivo.
     */
    GOOGLE_CLIENT_ID: "",

    /*
     * Configuración general de la evaluación.
     */
    EVALUACION: Object.freeze({
      EVALUADORES_POR_PROYECTO: 3,
      DURACION_MINUTOS: 10,
      TRASLADO_MINUTOS: 5
    }),

    /*
     * Configuración de la jornada.
     */
    JORNADA: Object.freeze({
      HORA_INICIO: "09:00",
      HORA_FIN: "14:30"
    }),

    /*
     * Estados oficiales de evaluación.
     */
    ESTADOS_EVALUACION: Object.freeze({
      PENDIENTE: "Pendiente",
      EN_PROGRESO: "En progreso",
      ENVIADA: "Enviada",
      CORRECCION_AUTORIZADA: "Corrección autorizada"
    }),

    /*
     * Estados oficiales de asistencia.
     */
    ESTADOS_ASISTENCIA: Object.freeze({
      PENDIENTE: "Pendiente",
      PRESENTADO: "Presentado",
      NO_PRESENTADO: "No presentado"
    }),

    /*
     * Roles de la plataforma.
     */
    ROLES: Object.freeze({
      EVALUADOR: "evaluador",
      EVALUADOR_UNIVERSAL: "evaluador_universal",
      ADMINISTRADOR_EVALUACION: "administrador_evaluacion",
      ADMINISTRADOR_PRINCIPAL: "administrador_principal"
    })
  });

  /*
   * Exponer la configuración al resto del frontend.
   */
  window.EVAL_CONFIG = CONFIG;

})();
