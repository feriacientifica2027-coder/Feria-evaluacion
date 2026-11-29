
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * PLANIFICADOR DE HORARIOS
 * Archivo: js/planificador.js
 ***************************************************************/

(() => {
  "use strict";

  const PLANIFICADOR = {
    configuracion: {
      inicio: "09:00",
      fin: "14:30",
      duracionEvaluacion: 10,
      traslado: 5,
      recesos: [
        { inicio: "10:30", fin: "10:45" },
        { inicio: "12:15", fin: "12:45" }
      ]
    },

    minutos(hora) {
      const [h, m] = hora.split(":").map(Number);
      return h * 60 + m;
    },

    hora(minutos) {
      const h = Math.floor(minutos / 60);
      const m = minutos % 60;

      return `${String(h).padStart(2, "0")}:` +
        `${String(m).padStart(2, "0")}`;
    },

    generarSlots(config = {}) {
      const c = { ...this.configuracion, ...config };

      const inicio = this.minutos(c.inicio);
      const fin = this.minutos(c.fin);

      const intervalo =
        Number(c.duracionEvaluacion) + Number(c.traslado);

      const recesos = (c.recesos || []).map(r => ({
        inicio: this.minutos(r.inicio),
        fin: this.minutos(r.fin)
      }));

      const slots = [];
      let actual = inicio;
      let orden = 1;

      while (actual + Number(c.duracionEvaluacion) <= fin) {
        const finalEvaluacion =
          actual + Number(c.duracionEvaluacion);

        const finalBloque = actual + intervalo;

        const chocaReceso = recesos.some(r =>
          actual < r.fin && finalBloque > r.inicio
        );

        if (chocaReceso) {
          const receso = recesos.find(r =>
            actual < r.fin && finalBloque > r.inicio
          );

          actual = receso.fin;
          continue;
        }

        if (finalEvaluacion <= fin && finalBloque <= fin) {
          slots.push({
            id: `S${String(orden).padStart(3, "0")}`,
            orden,
            inicio: this.hora(actual),
            fin: this.hora(finalEvaluacion),
            traslado_hasta: this.hora(finalBloque),
            duracion: Number(c.duracionEvaluacion)
          });

          orden++;
        }

        actual += intervalo;
      }

      return slots;
    },

    calcular(proyectos, asignaciones, slots) {
      if (!Array.isArray(proyectos) ||
          !Array.isArray(asignaciones) ||
          !Array.isArray(slots)) {
        throw new Error("Datos inválidos para planificar.");
      }

      const mapaAsignaciones = new Map();

      asignaciones.forEach(a => {
        mapaAsignaciones.set(String(a.proyecto_id), a);
      });

      const ocupacionEvaluadores = new Map();
      const horarios = [];
      const pendientes = [];

      const proyectosOrdenados = [...proyectos];

      for (const proyecto of proyectosOrdenados) {
        const asignacion = mapaAsignaciones.get(String(proyecto.id));

        if (!asignacion ||
            !Array.isArray(asignacion.evaluadores) ||
            asignacion.evaluadores.length !== 3) {
          pendientes.push({
            proyecto_id: proyecto.id,
            nombre: proyecto.nombre || "",
            motivo: "No tiene tres evaluadores asignados."
          });

          continue;
        }

        let colocado = false;

        for (const slot of slots) {
          const evaluadores = asignacion.evaluadores.map(String);

          const ocupado = evaluadores.some(id => {
            const llave = `${id}|${slot.id}`;
            return ocupacionEvaluadores.has(llave);
          });

          if (ocupado) continue;

          evaluadores.forEach(id => {
            const llave = `${id}|${slot.id}`;
            ocupacionEvaluadores.set(llave, proyecto.id);
          });

          horarios.push({
            proyecto_id: proyecto.id,
            codigo: proyecto.codigo || "",
            nombre: proyecto.nombre || "",
            slot_id: slot.id,
            inicio: slot.inicio,
            fin: slot.fin,
            evaluadores
          });

          colocado = true;
          break;
        }

        if (!colocado) {
          pendientes.push({
            proyecto_id: proyecto.id,
            nombre: proyecto.nombre || "",
            motivo: "No se encontró un horario compatible."
          });
        }
      }

      horarios.sort((a, b) =>
        a.inicio.localeCompare(b.inicio)
      );

      return {
        horarios,
        pendientes,
        total: proyectos.length,
        programados: horarios.length,
        pendientes_total: pendientes.length
      };
    },

    async obtenerDatos() {
      const respuesta = await EVAL_API.solicitar({
        accion: "obtener_datos_planificacion",
        token: EVAL_AUTH.obtenerToken()
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudieron obtener los datos."
        );
      }

      return {
        proyectos: respuesta.proyectos || [],
        asignaciones: respuesta.asignaciones || [],
        configuracion: respuesta.configuracion || {}
      };
    },

    async generar(config = {}) {
      if (!EVAL_GESTION_EVALUADORES.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const datos = await this.obtenerDatos();

      const configuracion = {
        ...this.configuracion,
        ...datos.configuracion,
        ...config
      };

      const slots = this.generarSlots(configuracion);

      const resultado = this.calcular(
        datos.proyectos,
        datos.asignaciones,
        slots
      );

      resultado.slots = slots;
      return resultado;
    },

    async guardar(resultado) {
      if (!EVAL_GESTION_EVALUADORES.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "guardar_horarios_automaticos",
        token: EVAL_AUTH.obtenerToken(),
        horarios: resultado.horarios,
        pendientes: resultado.pendientes || [],
        slots: resultado.slots || []
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudieron guardar los horarios."
        );
      }

      return respuesta;
    },

    mostrar(resultado, contenedor) {
      contenedor.replaceChildren();

      const resumen = document.createElement("p");

      resumen.textContent =
        `Programados: ${resultado.programados} | ` +
        `Pendientes: ${resultado.pendientes_total}`;

      contenedor.appendChild(resumen);

      const tabla = document.createElement("table");
      const thead = document.createElement("thead");
      const tbody = document.createElement("tbody");

      const encabezado = document.createElement("tr");

      [
        "Código",
        "Proyecto",
        "Inicio",
        "Fin",
        "Evaluadores"
      ].forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        encabezado.appendChild(th);
      });

      thead.appendChild(encabezado);

      resultado.horarios.forEach(h => {
        const tr = document.createElement("tr");

        [
          h.codigo,
          h.nombre,
          h.inicio,
          h.fin,
          h.evaluadores.join(", ")
        ].forEach(valor => {
          const td = document.createElement("td");
          td.textContent = String(valor);
          tr.appendChild(td);
        });

        tbody.appendChild(tr);
      });

      tabla.append(thead, tbody);
      contenedor.appendChild(tabla);

      if (resultado.pendientes.length) {
        const titulo = document.createElement("h3");
        titulo.textContent = "Pendientes de programación";

        const lista = document.createElement("ul");

        resultado.pendientes.forEach(p => {
          const li = document.createElement("li");
          li.textContent =
            `${p.nombre || p.proyecto_id}: ${p.motivo}`;

          lista.appendChild(li);
        });

        contenedor.append(titulo, lista);
      }
    }
  };

  window.EVAL_PLANIFICADOR = PLANIFICADOR;

})();
