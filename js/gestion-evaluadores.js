
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * GESTIÓN DE EVALUADORES
 * Archivo: js/gestion-evaluadores.js
 ***************************************************************/

(() => {
  "use strict";

  const GESTION = {
    evaluadores: [],

    esAdministrador() {
      const rol = window.EVAL_PANEL?.usuario?.rol;

      return [
        "administrador_evaluacion",
        "administrador_principal"
      ].includes(rol);
    },

    async consultar() {
      if (!this.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "consultar_evaluadores",
        token: EVAL_AUTH.obtenerToken()
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudieron consultar los evaluadores."
        );
      }

      this.evaluadores = respuesta.evaluadores || respuesta.datos || [];

      return this.evaluadores;
    },

    validar(datos) {
      if (!datos || typeof datos !== "object") {
        throw new Error("Datos inválidos.");
      }

      if (!datos.nombre?.trim()) {
        throw new Error("El nombre es obligatorio.");
      }

      if (!datos.correo?.trim()) {
        throw new Error("El correo es obligatorio.");
      }

      const correo = datos.correo.trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        throw new Error("El correo no tiene un formato válido.");
      }

      return {
        nombre: datos.nombre.trim(),
        correo: correo.toLowerCase(),
        especialidades: Array.isArray(datos.especialidades)
          ? datos.especialidades
              .map(x => String(x).trim())
              .filter(Boolean)
          : [],
        disponibilidad: Array.isArray(datos.disponibilidad)
          ? datos.disponibilidad
          : [],
        activo: datos.activo !== false,
        observaciones: String(datos.observaciones || "").trim()
      };
    },

    async registrar(datos) {
      if (!this.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const evaluador = this.validar(datos);

      const respuesta = await EVAL_API.solicitar({
        accion: "registrar_evaluador",
        token: EVAL_AUTH.obtenerToken(),
        evaluador
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo registrar el evaluador."
        );
      }

      await this.consultar();

      return respuesta;
    },

    async actualizar(datos) {
      if (!this.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      if (!datos.id) {
        throw new Error("Falta el identificador del evaluador.");
      }

      const evaluador = this.validar(datos);

      const respuesta = await EVAL_API.solicitar({
        accion: "actualizar_evaluador",
        token: EVAL_AUTH.obtenerToken(),
        id: datos.id,
        evaluador
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo actualizar el evaluador."
        );
      }

      await this.consultar();

      return respuesta;
    },

    async cambiarEstado(id, activo) {
      if (!this.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "cambiar_estado_evaluador",
        token: EVAL_AUTH.obtenerToken(),
        id,
        activo: Boolean(activo)
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudo cambiar el estado."
        );
      }

      await this.consultar();

      return respuesta;
    },

    renderizar(contenedor) {
      contenedor.replaceChildren();

      if (!this.evaluadores.length) {
        contenedor.textContent = "No hay evaluadores registrados.";
        return;
      }

      const tabla = document.createElement("table");
      const encabezado = document.createElement("thead");
      const cuerpo = document.createElement("tbody");

      const fila = document.createElement("tr");

      ["Nombre", "Correo", "Especialidades", "Estado"].forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        fila.appendChild(th);
      });

      encabezado.appendChild(fila);

      this.evaluadores.forEach(e => {
        const tr = document.createElement("tr");

        const valores = [
          e.nombre || "",
          e.correo || "",
          Array.isArray(e.especialidades)
            ? e.especialidades.join(", ")
            : e.especialidades || "",
          e.activo === false ? "Inactivo" : "Activo"
        ];

        valores.forEach(valor => {
          const td = document.createElement("td");
          td.textContent = String(valor);
          tr.appendChild(td);
        });

        cuerpo.appendChild(tr);
      });

      tabla.append(encabezado, cuerpo);
      contenedor.appendChild(tabla);
    }
  };

  window.EVAL_GESTION_EVALUADORES = GESTION;

})();
