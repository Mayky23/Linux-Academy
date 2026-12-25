# Linux Academy

![License](https://img.shields.io/badge/license-MIT-green)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-222222?logo=githubpages&logoColor=white)
![Version](https://img.shields.io/badge/version-2.1-blue)

Web educativa e interactiva para aprender comandos de Linux mediante retos progresivos, terminal simulada, pistas y desbloqueo de niveles por `FLAGS`.

Linux Academy está pensada para que el alumnado practique comandos de Linux de una forma más visual y guiada que una lista tradicional de ejercicios. La aplicación propone retos por niveles, valida la orden introducida en una terminal simulada y muestra el progreso del usuario durante el aprendizaje.

## URL

[https://mayky23.github.io/Linux-Academy/](https://mayky23.github.io/Linux-Academy/)


## Características

- Aprendizaje por niveles: básico, intermedio y avanzado.
- Terminal interactiva para practicar comandos, que acepta las distintas formas correctas de escribir cada uno.
- Explicación, misión y pista para cada ejercicio.
- Sistema de `FLAGS` para desbloquear el siguiente nivel.
- Progreso persistente en `localStorage`.
- Interfaz visual mejorada manteniendo la paleta original del proyecto.
- Catálogo de comandos separado en un archivo propio para facilitar el mantenimiento.
- Historial de terminal con navegación mediante flechas arriba y abajo.
- Posibilidad de limpiar la terminal con `clear`.
- Exportación e importación del progreso, también entre navegadores distintos.

## Estructura del proyecto

- `index.html`: estructura de la interfaz.
- `styles.css`: diseño visual, layout responsive y componentes.
- `script.js`: lógica principal de la aplicación, progreso y eventos.
- `commands-data.js`: base de datos de comandos, niveles y comprobación de respuestas.
- `progress.js`: lectura y validación del progreso guardado.
- `tests/`: pruebas de los ejercicios y del progreso.
- `assets/`: iconos y recursos gráficos.

## Cómo funciona

1. El usuario inicia la experiencia desde la pantalla principal.
2. El sistema carga el nivel actual y muestra el comando a practicar.
3. El alumno escribe el comando en la terminal simulada.
4. Si la respuesta es correcta, el progreso se actualiza y se carga el siguiente reto.
5. Al completar un nivel, se obtiene una `FLAG`.
6. La `FLAG` desbloquea el siguiente nivel.
7. El usuario puede exportar su progreso a un archivo JSON.
8. El usuario puede importar ese archivo, en este u otro navegador, para continuar donde lo dejó.

## Objetivo didáctico

El proyecto busca reforzar el aprendizaje práctico de Linux mediante:

- repetición guiada,
- feedback inmediato,
- progresión por dificultad,
- refuerzo visual del avance del alumno.

## Público objetivo

- Estudiantes que se inician en Linux.
- Docentes que quieran una herramienta de apoyo visual en clase.
- Personas que quieran practicar comandos básicos y avanzados de forma amena.

## Funciones destacadas de la terminal

- Soporte para `help`.
- Soporte para `clear`.
- Historial de comandos con flecha arriba y flecha abajo.
- Scroll interno para revisar intentos anteriores sin romper el diseño.

## Exportar e importar progreso

Linux Academy permite guardar y recuperar el avance del usuario mediante un archivo JSON.

- `Exportar progreso`: genera un backup del avance actual.
- `Importar progreso`: restaura el progreso guardado.

Al importar se comprueba que el contenido sea coherente. También se admiten las copias hechas con la versión 2.0.

## Pruebas

Con Node 18 o superior, sin instalar nada:

```bash
node --test tests/*.test.js
```

## Versiones

Los cambios de cada versión están en [CHANGELOG.md](CHANGELOG.md).

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). © 2026 Miguel Ángel Roldán de Haro ([Mayky23](https://github.com/Mayky23)).
