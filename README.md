
# Feria Científica 2027
## Instituto Benigno Jiménez Garay

Plataforma independiente de evaluación de proyectos para la Feria Científica 2027.

---

## 1. Objetivo

Gestionar el proceso de evaluación de proyectos científicos mediante una plataforma web independiente, con control de acceso por roles, asignaciones de evaluadores, rúbricas, horarios, asistencia y resultados.

## 2. Arquitectura

- **Frontend:** HTML, CSS y JavaScript.
- **Hosting frontend:** GitHub Pages.
- **Backend:** Google Apps Script.
- **Base de datos:** Google Sheets independiente.
- **Autenticación:** Google Identity Services.
- **Zona horaria:** America/Panama.

La plataforma de evaluación es independiente de la página institucional principal.

## 3. Estructura

```text
Feria-evaluacion/
├── index.html
├── login.html
├── panel.html
├── css/
│   ├── estilos.css
│   ├── login.css
│   └── panel.css
├── js/
│   ├── config.js
│   ├── api.js
│   ├── autenticacion.js
│   ├── panel.js
│   └── evaluaciones.js
├── assets/
│   └── logo.png
└── README.md
```

## 4. Roles

### Evaluador
- Acceder únicamente a proyectos asignados.
- Consultar horarios.
- Completar rúbricas.
- Guardar borradores.
- Enviar evaluaciones.

### Evaluador universal
- Consultar expedientes y evaluaciones.
- Consultar asignaciones y horarios.
- Registrar asistencia de presentadores.
- Consultar información de seguimiento.

### Administrador de evaluación
- Administrar asignaciones.
- Administrar evaluadores.
- Gestionar horarios.
- Gestionar rúbricas.
- Autorizar correcciones.
- Supervisar resultados.

### Administrador principal
- Control institucional completo.
- Gestionar usuarios y roles.
- Supervisar las operaciones.
- Consultar registros de auditoría.

Los permisos deben validarse en el backend.

## 5. Reglas de evaluación

- Cada proyecto debe tener tres evaluadores.
- Los evaluadores deben ser diferentes.
- Las asignaciones deben considerar disponibilidad y especialidad.
- Los borradores no se consideran evaluaciones enviadas.
- Las evaluaciones enviadas no deben modificarse sin autorización.
- Las correcciones deben quedar registradas.
- Los resultados se calcularán desde los datos validados del servidor.

## 6. Jornada

Configuración inicial propuesta:

- Inicio: 9:00 a. m.
- Finalización: 2:30 p. m.
- Evaluación: 10 minutos.
- Traslado: 5 minutos.

Los horarios son configurables desde el sistema.

## 7. Seguridad

- Autenticación mediante Google.
- Sesiones gestionadas por el backend.
- Validación de permisos por rol.
- Validación de asignaciones.
- Protección de evaluaciones enviadas.
- Registro de operaciones administrativas.
- Separación entre frontend y backend.
- No publicar secretos OAuth en GitHub.

## 8. Configuración

### Frontend

Los archivos de configuración se encuentran en:

`js/config.js`

Este archivo contiene los parámetros del frontend, las direcciones de API y la configuración del sistema.

### Backend

El backend será desplegado mediante Google Apps Script.

La base de datos se gestionará en Google Sheets independiente.

### Google OAuth

Se utilizará Google Identity Services con el cliente OAuth previamente configurado.

El Client ID público podrá configurarse en el frontend.

El secreto OAuth no debe colocarse en archivos públicos.

## 9. Estado del desarrollo

- [x] Estructura inicial del frontend.
- [x] Página inicial.
- [x] Página de acceso.
- [x] Panel inicial.
- [x] Configuración frontend.
- [x] Cliente API inicial.
- [x] Módulo de autenticación inicial.
- [x] Módulo de evaluaciones inicial.
- [x] Módulo de panel inicial.
- [x] Estilos de acceso.
- [x] Estilos del panel.
- [x] Documentación inicial.
- [ ] Conectar frontend con backend real.
- [ ] Implementar autenticación backend.
- [ ] Implementar administración de usuarios.
- [ ] Implementar asignación automática.
- [ ] Implementar horarios.
- [ ] Implementar rúbricas oficiales.
- [ ] Implementar borradores.
- [ ] Implementar envíos.
- [ ] Implementar asistencia.
- [ ] Implementar autorización de correcciones.
- [ ] Implementar informes.
- [ ] Implementar auditoría.
- [ ] Implementar resultados.
- [ ] Pruebas de seguridad.
- [ ] Publicación final.

---

## 10. Proyecto

**Feria Científica 2027**  
Instituto Benigno Jiménez Garay

Plataforma de evaluación independiente.
