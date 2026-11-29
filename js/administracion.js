
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * ADMINISTRACIÓN DE EVALUACIÓN
 * Archivo: js/administracion.js
 ***************************************************************/

(() => {
  "use strict";

  const ADMIN = {
    datos: {},

    autorizadoLocal() {
      const usuario = EVAL_PANEL?.usuario;
      const rol = usuario?.rol;

      return [
        "administrador_evaluacion",
        "administrador_principal"
      ].includes(rol);
    },

    async cargar() {
      const contenedor = document.getElementById(
        "administracion-contenido"
      );

      if (!contenedor) return;

      if (!this.autorizadoLocal()) {
        contenedor.textContent =
          "No tienes permisos para acceder a la administración.";
        return;
      }

      contenedor.textContent = "Cargando administración...";

      try {
        const respuesta = await EVAL_API.solicitar({
          accion: "consultar_administracion",
          token: EVAL_AUTH.obtenerToken()
        });

        if (!respuesta || !respuesta.correcto) {
          contenedor.textContent =
            respuesta?.mensaje || "Error al cargar administración.";
          return;
        }

        this.datos = respuesta.datos || {};
        this.renderizar(contenedor);

      } catch (error) {
        console.error(error);
        contenedor.textContent =
          "No se pudo cargar la información administrativa.";
      }
    },

    renderizar(contenedor) {
      contenedor.replaceChildren();

      const titulo = document.createElement("h2");
      titulo.textContent = "Administración de evaluación";

      const descripcion = document.createElement("p");
      descripcion.textContent =
        "Gestiona evaluadores, asignaciones, horarios y rúbricas.";

      contenedor.append(titulo, descripcion);

      const secciones = [
        {
          titulo: "Evaluadores",
          descripcion: "Consulta los evaluadores registrados.",
          accion: "consultar_evaluadores"
        },
        {
          titulo: "Asignaciones",
          descripcion: "Consulta la distribución de proyectos.",
          accion: "consultar_asignaciones"
        },
        {
          titulo: "Rúbrica",
          descripcion: "Consulta los criterios de evaluación.",
          accion: "consultar_rubrica"
        },
        {
          titulo: "Correcciones",
          descripcion: "Consulta las solicitudes y autorizaciones.",
          accion: "consultar_correcciones"
        }
      ];

      secciones.forEach(seccion => {
        const tarjeta = document.createElement("section");
        tarjeta.className = "tarjeta";

        const h3 = document.createElement("h3");
        h3.textContent = seccion.titulo;

        const p = document.createElement("p");
        p.textContent = seccion.descripcion;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Consultar";
        boton.dataset.adminAccion = seccion.accion;

        boton.addEventListener("click", () => {
          this.consultarModulo(seccion.accion, tarjeta);
        });

        tarjeta.append(h3, p, boton);
        contenedor.appendChild(tarjeta);
      });
    },

    async consultarModulo(accion, contenedor) {
      if (!this.autorizadoLocal()) {
        contenedor.textContent = "Acceso no autorizado.";
        return;
      }

      const resultado = document.createElement("div");
      resultado.textContent = "Consultando...";
      contenedor.appendChild(resultado);

      try {
        const respuesta = await EVAL_API.solicitar({
          accion,
          token: EVAL_AUTH.obtenerToken()
        });

        resultado.replaceChildren();

        if (!respuesta || !respuesta.correcto) {
          resultado.textContent =
            respuesta?.mensaje || "Consulta no disponible.";
          return;
        }

        this.mostrarDatos(resultado, respuesta);

      } catch (error) {
        console.error(error);
        resultado.textContent = "Error durante la consulta.";
      }
    },

    mostrarDatos(contenedor, respuesta) {
      const datos = respuesta.datos ||
        respuesta.evaluadores ||
        respuesta.asignaciones ||
        respuesta.rubrica ||
        respuesta.correcciones ||
        [];

      if (!Array.isArray(datos)) {
        const pre = document.createElement("pre");
        pre.textContent = JSON.stringify(datos, null, 2);
        contenedor.appendChild(pre);
        return;
      }

      if (!datos.length) {
        contenedor.textContent = "No hay registros disponibles.";
        return;
      }

      const tabla = document.createElement("table");
      const tbody = document.createElement("tbody");

      datos.forEach(registro => {
        const tr = document.createElement("tr");

        Object.values(registro).forEach(valor => {
          const td = document.createElement("td");
          td.textContent = String(valor ?? "");
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });

      tabla.appendChild(tbody);
      contenedor.appendChild(tabla);
    }
  };

  window.EVAL_ADMIN = ADMIN;

})();
