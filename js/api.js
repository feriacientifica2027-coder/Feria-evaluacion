
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * INSTITUTO BENIGNO JIMÉNEZ GARAY
 *
 * CLIENTE API
 * Archivo: js/api.js
 ***************************************************************/

(function () {
  "use strict";

  const API = {

    /**
     * Comprueba que la URL del backend esté configurada.
     */
    obtenerURL: function () {
      const config = window.EVAL_CONFIG;

      if (!config || !config.API_URL) {
        throw new Error(
          "La URL del backend todavía no está configurada."
        );
      }

      return config.API_URL;
    },

    /**
     * Envía una solicitud al backend.
     * Utiliza text/plain para evitar el preflight CORS
     * habitual de solicitudes JSON en algunos escenarios.
     */
    solicitar: async function (datos) {
      const url = this.obtenerURL();

      try {
        const respuesta = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(datos)
        });

        if (!respuesta.ok) {
          throw new Error(
            "El servidor respondió con HTTP " + respuesta.status
          );
        }

        const resultado = await respuesta.json();

        if (!resultado || typeof resultado !== "object") {
          throw new Error("Respuesta inválida del servidor.");
        }

        return resultado;

      } catch (error) {
        console.error("Error de API:", error);

        throw new Error(
          "No se pudo comunicar con el servidor. " +
          "Verifica la conexión e inténtalo nuevamente."
        );
      }
    },

    /**
     * Consulta de estado del sistema.
     */
    estado: async function () {
      const url = this.obtenerURL();

      try {
        const respuesta = await fetch(url, {
          method: "GET"
        });

        if (!respuesta.ok) {
          throw new Error("No se pudo consultar el servidor.");
        }

        return await respuesta.json();

      } catch (error) {
        console.error("Error al consultar estado:", error);

        throw new Error(
          "No se pudo verificar el estado del sistema."
        );
      }
    },

    /**
     * Inicio de sesión.
     * El backend validará la identidad y los permisos.
     */
    iniciarSesionGoogle: async function (credential) {
      if (!credential || typeof credential !== "string") {
        throw new Error("Credencial de Google inválida.");
      }

      return this.solicitar({
        accion: "autenticacion_google",
        credential: credential
      });
    },

    /**
     * Consulta la sesión activa.
     */
    consultarSesion: async function (token) {
      if (!token) {
        throw new Error("No existe token de sesión.");
      }

      return this.solicitar({
        accion: "consultar_sesion",
        token: token
      });
    },

    /**
     * Cierra la sesión en el servidor.
     */
    cerrarSesion: async function (token) {
      if (!token) {
        return {
          correcto: false,
          mensaje: "No existe token de sesión."
        };
      }

      return this.solicitar({
        accion: "cerrar_sesion",
        token: token
      });
    }

  };

  /*
   * Exponer el cliente API.
   */
  window.EVAL_API = API;

})();
