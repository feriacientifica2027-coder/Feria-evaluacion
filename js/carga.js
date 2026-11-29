
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * SISTEMA CENTRAL DE CARGA
 * Archivo: js/carga.js
 ***************************************************************/

(() => {
  "use strict";

  const CARGA = {
    ultimaCarga: {},

    async cargar(seccion) {
      const token = EVAL_AUTH.obtenerToken();

      if (!token) {
        window.location.href = "login.html";
        return;
      }

      try {
        switch (seccion) {
          case "inicio":
            await this.inicio();
            break;

          case "proyectos":
            await this.proyectos();
            break;

          case "evaluaciones":
            await this.evaluaciones();
            break;

          case "horario":
            await this.horario();
            break;

          case "asistencia":
            await this.asistencia();
            break;

          case "administracion":
            await this.administracion();
            break;

          case "resultados":
            await this.resultados();
            break;

          default:
            console.warn("Sección desconocida:", seccion);
        }

      } catch (error) {
        console.error("Error de carga:", error);
        this.error(seccion, error.message || "Error al cargar.");
      }
    },

    async inicio() {
      const contenedor = document.getElementById("inicio-contenido");

      if (contenedor) {
        contenedor.textContent =
          "Bienvenido al sistema de evaluación de la Feria Científica 2027.";
      }
    },

    async proyectos() {
      if (!window.EVAL_PROYECTOS) return;

      await EVAL_PROYECTOS.consultar();
    },

    async evaluaciones() {
      if (!window.EVAL_EVALUACIONES) return;

      if (typeof EVAL_EVALUACIONES.consultar === "function") {
        await EVAL_EVALUACIONES.consultar();
      } else if (
        typeof EVAL_EVALUACIONES.consultarEvaluaciones === "function"
      ) {
        await EVAL_EVALUACIONES.consultarEvaluaciones();
      }
    },

    async horario() {
      if (!window.EVAL_HORARIO) return;

      await EVAL_HORARIO.cargar();
    },

    async asistencia() {
      if (!window.EVAL_ASISTENCIA) return;

      await EVAL_ASISTENCIA.consultar();
    },

    async administracion() {
      if (!window.EVAL_ADMIN) return;

      await EVAL_ADMIN.cargar();
    },

    async resultados() {
      const contenedor = document.getElementById("lista-resultados");

      if (!contenedor) return;

      contenedor.textContent = "Consultando resultados...";

      const respuesta = await EVAL_API.solicitar({
        accion: "consultar_resultados",
        token: EVAL_AUTH.obtenerToken()
      });

      if (!respuesta || !respuesta.correcto) {
        contenedor.textContent =
          respuesta?.mensaje || "No fue posible consultar resultados.";
        return;
      }

      this.renderizarResultados(
        contenedor,
        respuesta.resultados || []
      );
    },

    renderizarResultados(contenedor, resultados) {
      contenedor.replaceChildren();

      if (!resultados.length) {
        contenedor.textContent = "No hay resultados disponibles.";
        return;
      }

      const tabla = document.createElement("table");
      const thead = document.createElement("thead");
      const tbody = document.createElement("tbody");

      const encabezado = document.createElement("tr");

      ["Proyecto", "Código", "Promedio"].forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        encabezado.appendChild(th);
      });

      thead.appendChild(encabezado);

      resultados.forEach(resultado => {
        const tr = document.createElement("tr");

        [
          resultado.nombre || "",
          resultado.codigo || "",
          resultado.promedio ?? "Pendiente"
        ].forEach(valor => {
          const td = document.createElement("td");
          td.textContent = String(valor);
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });

      tabla.append(thead, tbody);
      contenedor.appendChild(tabla);
    },

    error(seccion, mensaje) {
      const ids = {
        proyectos: "lista-proyectos",
        evaluaciones: "lista-evaluaciones",
        horario: "lista-horario",
        asistencia: "lista-asistencia",
        administracion: "administracion-contenido",
        resultados: "lista-resultados"
      };

      const contenedor = document.getElementById(ids[seccion]);

      if (contenedor) {
        contenedor.textContent = mensaje;
      }
    }
  };

  window.EVAL_CARGA = CARGA;

})();
