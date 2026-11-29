
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * CONTROL DEL CICLO DE EVALUACIONES
 * Archivo: js/control-evaluacion.js
 ***************************************************************/

(() => {
  "use strict";

  const CONTROL = {
    estados: {
      PENDIENTE: "Pendiente",
      BORRADOR: "Borrador",
      ENVIADA: "Enviada",
      CORRECCION: "Corrección autorizada"
    },

    async guardarBorrador(datos) {
      if (!datos || !datos.proyecto_id) {
        throw new Error("Falta el proyecto.");
      }

      if (!datos.puntuaciones) {
        throw new Error("Faltan las puntuaciones.");
      }

      EVAL_RUBRICA.validarPuntuaciones(
        datos.puntuaciones,
        datos.rubrica || EVAL_RUBRICA.configuracion
      );

      const respuesta = await EVAL_API.solicitar({
        accion: "guardar_borrador_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        proyecto_id: String(datos.proyecto_id),
        evaluacion_id: datos.evaluacion_id || null,
        puntuaciones: datos.puntuaciones,
        observaciones: String(datos.observaciones || "")
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo guardar el borrador."
        );
      }

      return respuesta;
    },

    async enviar(datos) {
      if (!datos || !datos.proyecto_id) {
        throw new Error("Falta el proyecto.");
      }

      EVAL_RUBRICA.validarPuntuaciones(
        datos.puntuaciones,
        datos.rubrica || EVAL_RUBRICA.configuracion
      );

      const confirmacion = window.confirm(
        "¿Deseas enviar definitivamente esta evaluación? " +
        "Después del envío no podrás modificarla sin autorización."
      );

      if (!confirmacion) {
        return {
          correcto: false,
          cancelado: true
        };
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "enviar_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        proyecto_id: String(datos.proyecto_id),
        evaluacion_id: datos.evaluacion_id || null,
        puntuaciones: datos.puntuaciones,
        observaciones: String(datos.observaciones || "")
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo enviar la evaluación."
        );
      }

      return respuesta;
    },

    async consultarEstado(evaluacionId) {
      if (!evaluacionId) {
        throw new Error("Falta el identificador de evaluación.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "consultar_estado_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        evaluacion_id: evaluacionId
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo consultar el estado."
        );
      }

      return respuesta;
    },

    async solicitarCorreccion(evaluacionId, motivo) {
      if (!evaluacionId) {
        throw new Error("Falta la evaluación.");
      }

      const texto = String(motivo || "").trim();

      if (texto.length < 10) {
        throw new Error(
          "El motivo debe contener al menos 10 caracteres."
        );
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "solicitar_correccion_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        evaluacion_id: evaluacionId,
        motivo: texto
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo solicitar la corrección."
        );
      }

      return respuesta;
    },

    async autorizarCorreccion(evaluacionId, motivo) {
      const rol = EVAL_PANEL?.usuario?.rol;

      if (![
        "administrador_evaluacion",
        "administrador_principal"
      ].includes(rol)) {
        throw new Error("No tienes permisos para autorizar.");
      }

      const texto = String(motivo || "").trim();

      if (texto.length < 10) {
        throw new Error(
          "Debe registrarse un motivo de autorización."
        );
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "autorizar_correccion_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        evaluacion_id: evaluacionId,
        motivo: texto
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo autorizar la corrección."
        );
      }

      return respuesta;
    },

    async consultarAuditoria(evaluacionId) {
      const rol = EVAL_PANEL?.usuario?.rol;

      if (![
        "administrador_evaluacion",
        "administrador_principal"
      ].includes(rol)) {
        throw new Error("No tienes permisos para consultar la auditoría.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "consultar_auditoria_evaluacion",
        token: EVAL_AUTH.obtenerToken(),
        evaluacion_id: evaluacionId
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo consultar la auditoría."
        );
      }

      return respuesta;
    },

    puedeEditar(estado) {
      return [
        this.estados.PENDIENTE,
        this.estados.BORRADOR,
        this.estados.CORRECCION
      ].includes(estado);
    },

    estaBloqueada(estado) {
      return estado === this.estados.ENVIADA;
    }
  };

  window.EVAL_CONTROL_EVALUACION = CONTROL;

})();
