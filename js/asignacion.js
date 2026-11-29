
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * ASIGNACIÓN AUTOMÁTICA
 * Archivo: js/asignacion.js
 ***************************************************************/

(() => {
  "use strict";

  const ASIGNACION = {
    evaluarCompatibilidad(proyecto, evaluador) {
      const especialidadesProyecto = (
        proyecto.especialidades || proyecto.categorias || []
      ).map(x => String(x).toLowerCase());

      const especialidadesEvaluador = (
        evaluador.especialidades || []
      ).map(x => String(x).toLowerCase());

      if (!especialidadesProyecto.length) return 0;

      const coincidencias = especialidadesProyecto.filter(
        x => especialidadesEvaluador.includes(x)
      );

      return coincidencias.length / especialidadesProyecto.length;
    },

    tieneConflicto(proyecto, evaluador) {
      const conflictos = [
        ...(evaluador.proyectos_excluidos || []),
        ...(evaluador.conflictos || [])
      ].map(String);

      return conflictos.includes(String(proyecto.id));
    },

    estaDisponible(evaluador, slot) {
      const disponibilidad = evaluador.disponibilidad || [];

      if (!disponibilidad.length) return true;

      return disponibilidad.some(d => {
        if (typeof d === "string") {
          return d === String(slot.id);
        }

        return String(d.slot_id) === String(slot.id) &&
          d.disponible !== false;
      });
    },

    calcular(proyectos, evaluadores, slots, opciones = {}) {
      const cantidad = Number(opciones.evaluadoresPorProyecto || 3);
      const maxPorSlot = Number(opciones.maxProyectosPorSlot || 1);

      if (cantidad !== 3) {
        throw new Error(
          "La configuración de esta feria requiere tres evaluadores por proyecto."
        );
      }

      if (!Array.isArray(proyectos) ||
          !Array.isArray(evaluadores) ||
          !Array.isArray(slots)) {
        throw new Error("Datos de asignación inválidos.");
      }

      const evaluadoresActivos = evaluadores.filter(
        e => e.activo !== false
      );

      const carga = {};
      const cargaSlot = {};
      const asignaciones = [];
      const pendientes = [];

      evaluadoresActivos.forEach(e => {
        carga[String(e.id)] = 0;
      });

      const proyectosOrdenados = [...proyectos].sort((a, b) => {
        const dificultadA = (a.especialidades || a.categorias || []).length;
        const dificultadB = (b.especialidades || b.categorias || []).length;

        return dificultadB - dificultadA;
      });

      for (const proyecto of proyectosOrdenados) {
        let asignado = false;

        const slotsProyecto = [...slots].sort(
          (a, b) => Number(a.orden || 0) - Number(b.orden || 0)
        );

        for (const slot of slotsProyecto) {
          const candidatos = evaluadoresActivos
            .filter(e => this.estaDisponible(e, slot))
            .filter(e => !this.tieneConflicto(proyecto, e))
            .filter(e => {
              const llave = `${e.id}|${slot.id}`;
              return (cargaSlot[llave] || 0) < maxPorSlot;
            })
            .sort((a, b) => {
              const compatibilidadA = this.evaluarCompatibilidad(
                proyecto, a
              );

              const compatibilidadB = this.evaluarCompatibilidad(
                proyecto, b
              );

              const puntuacionA =
                carga[String(a.id)] * 4 -
                compatibilidadA * 10;

              const puntuacionB =
                carga[String(b.id)] * 4 -
                compatibilidadB * 10;

              return puntuacionA - puntuacionB;
            });

          if (candidatos.length < cantidad) continue;

          const seleccionados = candidatos.slice(0, cantidad);

          const asignacion = {
            proyecto_id: proyecto.id,
            proyecto_codigo: proyecto.codigo || "",
            slot_id: slot.id,
            evaluadores: seleccionados.map(e => String(e.id))
          };

          asignaciones.push(asignacion);

          seleccionados.forEach(e => {
            const id = String(e.id);
            const llave = `${id}|${slot.id}`;

            carga[id] = (carga[id] || 0) + 1;
            cargaSlot[llave] = (cargaSlot[llave] || 0) + 1;
          });

          asignado = true;
          break;
        }

        if (!asignado) {
          pendientes.push({
            proyecto_id: proyecto.id,
            codigo: proyecto.codigo || "",
            nombre: proyecto.nombre || "",
            motivo: "No se encontró una asignación compatible."
          });
        }
      }

      return {
        asignaciones,
        pendientes,
        cargas: carga,
        total_proyectos: proyectos.length,
        total_asignados: asignaciones.length,
        total_pendientes: pendientes.length
      };
    },

    async obtenerDatos() {
      const respuesta = await EVAL_API.solicitar({
        accion: "obtener_datos_asignacion",
        token: EVAL_AUTH.obtenerToken()
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudieron obtener los datos."
        );
      }

      return {
        proyectos: respuesta.proyectos || [],
        evaluadores: respuesta.evaluadores || [],
        slots: respuesta.slots || []
      };
    },

    async generar(opciones = {}) {
      if (!EVAL_GESTION_EVALUADORES.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      const datos = await this.obtenerDatos();

      const resultado = this.calcular(
        datos.proyectos,
        datos.evaluadores,
        datos.slots,
        opciones
      );

      return resultado;
    },

    async guardar(resultado) {
      if (!EVAL_GESTION_EVALUADORES.esAdministrador()) {
        throw new Error("Permisos insuficientes.");
      }

      if (!resultado || !Array.isArray(resultado.asignaciones)) {
        throw new Error("No hay asignaciones válidas.");
      }

      const respuesta = await EVAL_API.solicitar({
        accion: "guardar_asignaciones_automaticas",
        token: EVAL_AUTH.obtenerToken(),
        asignaciones: resultado.asignaciones,
        pendientes: resultado.pendientes || []
      });

      if (!respuesta?.correcto) {
        throw new Error(
          respuesta?.mensaje || "No se pudieron guardar las asignaciones."
        );
      }

      return respuesta;
    },

    mostrar(resultado, contenedor) {
      contenedor.replaceChildren();

      const resumen = document.createElement("p");

      resumen.textContent =
        `Asignados: ${resultado.total_asignados} | ` +
        `Pendientes: ${resultado.total_pendientes}`;

      contenedor.appendChild(resumen);

      const tabla = document.createElement("table");
      const thead = document.createElement("thead");
      const tbody = document.createElement("tbody");

      const encabezado = document.createElement("tr");

      ["Proyecto", "Código", "Horario", "Evaluadores"].forEach(
        texto => {
          const th = document.createElement("th");
          th.textContent = texto;
          encabezado.appendChild(th);
        }
      );

      thead.appendChild(encabezado);

      resultado.asignaciones.forEach(a => {
        const tr = document.createElement("tr");

        [
          a.proyecto_id,
          a.proyecto_codigo,
          a.slot_id,
          a.evaluadores.join(", ")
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
        const h3 = document.createElement("h3");
        h3.textContent = "Proyectos pendientes de revisión";

        const lista = document.createElement("ul");

        resultado.pendientes.forEach(p => {
          const li = document.createElement("li");
          li.textContent = `${p.codigo || p.proyecto_id}: ${p.motivo}`;
          lista.appendChild(li);
        });

        contenedor.append(h3, lista);
      }
    }
  };

  window.EVAL_ASIGNACION = ASIGNACION;

})();
