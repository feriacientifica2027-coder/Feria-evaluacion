
/***************************************************************
 * FERIA CIENTÍFICA 2027
 * MOTOR DE RÚBRICA
 * Archivo: js/rubrica.js
 ***************************************************************/

(() => {
  "use strict";

  const RUBRICA = {
    configuracion: {
      escalaMinima: 0,
      escalaMaxima: 100,
      criterios: [
        {
          id: "C1",
          nombre: "Planteamiento del problema",
          peso: 15,
          descripcion: "Claridad y relevancia del problema."
        },
        {
          id: "C2",
          nombre: "Metodología",
          peso: 20,
          descripcion: "Diseño y desarrollo metodológico."
        },
        {
          id: "C3",
          nombre: "Investigación",
          peso: 20,
          descripcion: "Fundamentación y análisis de información."
        },
        {
          id: "C4",
          nombre: "Resultados",
          peso: 20,
          descripcion: "Resultados y evidencias obtenidas."
        },
        {
          id: "C5",
          nombre: "Creatividad e innovación",
          peso: 10,
          descripcion: "Originalidad y propuesta innovadora."
        },
        {
          id: "C6",
          nombre: "Comunicación científica",
          peso: 10,
          descripcion: "Explicación y comunicación del proyecto."
        },
        {
          id: "C7",
          nombre: "Dominio del tema",
          peso: 5,
          descripcion: "Comprensión y dominio de los contenidos."
        }
      ]
    },

    validarConfiguracion(configuracion) {
      if (!configuracion ||
          !Array.isArray(configuracion.criterios) ||
          !configuracion.criterios.length) {
        throw new Error("La rúbrica no contiene criterios.");
      }

      const ids = new Set();
      let suma = 0;

      configuracion.criterios.forEach(c => {
        if (!c.id || !c.nombre) {
          throw new Error("Hay criterios sin identificador o nombre.");
        }

        if (ids.has(String(c.id))) {
          throw new Error("Hay identificadores de criterios duplicados.");
        }

        ids.add(String(c.id));

        const peso = Number(c.peso);

        if (!Number.isFinite(peso) || peso < 0) {
          throw new Error("Peso inválido en un criterio.");
        }

        suma += peso;
      });

      if (Math.abs(suma - 100) > 0.000001) {
        throw new Error(
          `Los pesos deben sumar 100 %. Suma actual: ${suma} %.`
        );
      }

      return true;
    },

    obtener() {
      return structuredClone(this.configuracion);
    },

    establecer(configuracion) {
      this.validarConfiguracion(configuracion);
      this.configuracion = structuredClone(configuracion);
      return this.obtener();
    },

    validarPuntuaciones(puntuaciones, configuracion = this.configuracion) {
      this.validarConfiguracion(configuracion);

      if (!puntuaciones || typeof puntuaciones !== "object") {
        throw new Error("No se recibieron puntuaciones.");
      }

      const minimo = Number(configuracion.escalaMinima ?? 0);
      const maximo = Number(configuracion.escalaMaxima ?? 100);

      configuracion.criterios.forEach(c => {
        const valor = puntuaciones[c.id];

        if (valor === undefined || valor === null || valor === "") {
          throw new Error(`Falta la puntuación: ${c.nombre}.`);
        }

        const numero = Number(valor);

        if (!Number.isFinite(numero) ||
            numero < minimo ||
            numero > maximo) {
          throw new Error(
            `La puntuación de ${c.nombre} debe estar entre ${minimo} y ${maximo}.`
          );
        }
      });

      return true;
    },

    calcular(puntuaciones, configuracion = this.configuracion) {
      this.validarPuntuaciones(puntuaciones, configuracion);

      const minimo = Number(configuracion.escalaMinima ?? 0);
      const maximo = Number(configuracion.escalaMaxima ?? 100);
      const rango = maximo - minimo;

      if (rango <= 0) {
        throw new Error("La escala de evaluación no es válida.");
      }

      let total = 0;

      const detalle = configuracion.criterios.map(c => {
        const valor = Number(puntuaciones[c.id]);

        const normalizado = ((valor - minimo) / rango) * 100;

        const aporte = normalizado * (Number(c.peso) / 100);

        total += aporte;

        return {
          id: c.id,
          nombre: c.nombre,
          puntuacion: valor,
          peso: Number(c.peso),
          aporte
        };
      });

      return {
        total: Number(total.toFixed(4)),
        detalle
      };
    }
  };

  window.EVAL_RUBRICA = RUBRICA;

})();
