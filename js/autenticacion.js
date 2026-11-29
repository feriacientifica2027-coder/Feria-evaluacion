
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * CONTROL DE AUTENTICACIÓN DEL FRONTEND
 * Archivo: js/autenticacion.js
 ***************************************************************/

(function () {
  "use strict";

  const AUTH = {

    /**
     * Obtener token de sesión local.
     */
    obtenerToken: function () {
      return sessionStorage.getItem("EVAL_TOKEN");
    },

    /**
     * Guardar token de sesión.
     */
    guardarToken: function (token) {
      if (!token || typeof token !== "string") {
        throw new Error("Token inválido.");
      }

      sessionStorage.setItem("EVAL_TOKEN", token);
    },

    /**
     * Eliminar token local.
     */
    eliminarToken: function () {
      sessionStorage.removeItem("EVAL_TOKEN");
    },

    /**
     * Verificar sesión en el servidor.
     *
     * El backend debe validar el token, su expiración,
     * revocación y el usuario correspondiente.
     */
    verificarSesion: async function () {
      const token = this.obtenerToken();

      if (!token) {
        return {
          correcto: false,
          autenticado: false,
          mensaje: "No existe una sesión."
        };
      }

      try {
        const resultado =
          await window.EVAL_API.consultarSesion(token);

        if (
          !resultado ||
          resultado.correcto !== true ||
          resultado.autenticado !== true
        ) {
          this.eliminarToken();

          return {
            correcto: false,
            autenticado: false,
            mensaje: "La sesión no es válida."
          };
        }

        return resultado;

      } catch (error) {
        return {
          correcto: false,
          autenticado: false,
          mensaje: error.message ||
            "No se pudo verificar la sesión."
        };
      }
    },

    /**
     * Cerrar sesión.
     *
     * El servidor debe revocar la sesión.
     * El token local se elimina incluso si falla la conexión.
     */
    cerrarSesion: async function () {
      const token = this.obtenerToken();

      try {
        if (token && window.EVAL_API) {
          await window.EVAL_API.cerrarSesion(token);
        }
      } finally {
        this.eliminarToken();
      }

      return {
        correcto: true
      };
    },

    /**
     * Exigir sesión validada por servidor.
     *
     * No confiar en el rol almacenado en el navegador.
     */
    exigirSesion: async function () {
      const resultado = await this.verificarSesion();

      if (!resultado.autenticado) {
        window.location.replace("login.html");
        return null;
      }

      return resultado.usuario || null;
    },

    /**
     * Redireccionar al acceso si no existe
     * una sesión local.
     *
     * Esta comprobación es provisional y no constituye
     * seguridad por sí sola.
     */
    exigirTokenLocal: function () {
      if (!this.obtenerToken()) {
        window.location.replace("login.html");
        return false;
      }

      return true;
    }

  };

  /*
   * Exponer módulo de autenticación.
   */
  window.EVAL_AUTH = AUTH;

})();
