
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * CÁLCULO DE CALIFICACIONES
 * Archivo: js/calificaciones.js
 ***************************************************************/

(() => {
  "use strict";

  const CALIFICACIONES = {
    calcularEvaluador(puntuaciones, rubrica) {
      return EVAL_RUBRICA.calcular(puntuaciones, rubrica);
    },

    validarEvaluaciones(evaluaciones) {
      if (!Array.isArray(evaluaciones)) {
        throw new Error("Las evaluaciones deben ser una lista.");
      }

      if (evaluaciones.length !== 3) {
        throw new Error(
          "Se requieren exactamente tres evaluaciones para calcular el promedio."
        );
      }

      const ids = evaluaciones.map(e => String(e.evaluador_id));

      if (ids.some(id => !id || id === "undefined")) {
        throw new Error("Hay evaluaciones sin evaluador identificado.");
      }

      if (new Set(ids).size !== 3) {
        throw new Error(
          "Los tres evaluadores deben ser diferentes."
        );
      }

      evaluaciones.forEach(e => {
        if (e.estado !== "Enviada" && e.estado !== "enviada") {
          throw new Error(
            "Solo se pueden calcular resultados con evaluaciones enviadas."
          );
        }
      });

      return true;
    },

    calcularPromedio(evaluaciones, rubrica) {
      this.validarEvaluaciones(evaluaciones);

      const resultados = evaluaciones.map(e => {
        const calculo = EVAL_RUBRICA.calcular(
          e.puntuaciones,
          rubrica
        );

        return {
          evaluador_id: String(e.evaluador_id),
          evaluacion_id: e.id || "",
          total: calculo.total,
          detalle: calculo.detalle
        };
      });

      const promedio = resultados.reduce(
        (sum, e) => sum + e.total, 0
      ) / resultados.length;

      const minimo = Math.min(...resultados.map(e => e.total));
      const maximo = Math.max(...resultados.map(e => e.total));
      const diferencia = maximo - minimo;

      return {
        evaluaciones: resultados,
        promedio: Number(promedio.toFixed(4)),
        minimo: Number(minimo.toFixed(4)),
        maximo: Number(maximo.toFixed(4)),
        diferencia: Number(diferencia.toFixed(4)),
        requiere_revision: diferencia > 20
      };
    },

    promedioPorCriterio(evaluaciones, rubrica) {
      this.validarEvaluaciones(evaluaciones);

      const resultados = {};

      rubrica.criterios.forEach(c => {
        const valores = evaluaciones.map(e => {
          const valor = Number(e.puntuaciones[c.id]);

          if (!Number.isFinite(valor)) {
            throw new Error(
              `Puntuación inválida para ${c.nombre}.`
            );
          }

          return valor;
        });

        resultados[c.id] = {
          nombre: c.nombre,
          promedio: Number(
            (valores.reduce((a, b) => a + b, 0) /
              valores.length).toFixed(4)
          ),
          peso: Number(c.peso)
        };
      });

      return resultados;
    },

    prepararResultado(proyectoId, evaluaciones, rubrica) {
      const resultado = this.calcularPromedio(
        evaluaciones,
        rubrica
      );

      const criterios = this.promedioPorCriterio(
        evaluaciones,
        rubrica
      );

      return {
        proyecto_id: String(proyectoId),
        promedio: resultado.promedio,
        minimo: resultado.minimo,
        maximo: resultado.maximo,
        diferencia: resultado.diferencia,
        requiere_revision: resultado.requiere_revision,
        criterios,
        cantidad_evaluaciones: 3,
        calculado: true
      };
    }
  };

  window.EVAL_CALIFICACIONES = CALIFICACIONES;

})();
