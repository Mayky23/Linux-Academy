# Changelog

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [2.1] - 2026-12-25

### Corregido
- Las copias de progreso solo se podían importar en el mismo navegador que las creó, y dejaban de servir al borrar sus datos. Ahora funcionan en cualquiera, incluidas las de la 2.0.
- Se rechazaban respuestas correctas, como `ps aux`, `grep error log.txt`, `chmod u+x script.sh` o `ip addr`.
- Se daba por bueno `chmod x script.sh`, que no funciona en Linux.
- `pwd` mostraba `/home/usuario` estando dentro de `documentos`.
- Al escribir rápido, la respuesta se comprobaba con el reto anterior.
- Un progreso guardado dañado podía bloquear la página.
- Enunciados y salidas que no se correspondían con el comando: `ss`, `netstat`, `tar`, `grep`, `lsattr` y `ps`.
- `chown`, `umount` y `netstat -p` se enseñaban sin `sudo`.

### Añadido
- Aviso específico cuando a la orden solo le falta `sudo`.
- `Escape` cierra las ventanas e `Intro` envía la FLAG.
- Mejoras para lectores de pantalla.
- Pruebas en `tests/`.

### Cambiado
- Las instrucciones solo se abren solas en la primera visita.

## 2.0 - 2026-04-02

- Refactor del JavaScript principal y separación de datos en `commands-data.js`.
- Rediseño de la interfaz y del panel de progreso.
- Terminal más limpia, con scroll e historial.
- Exportación e importación del progreso.

## 1.0 - 2025-05-03

- Primera versión.

[2.1]: https://github.com/Mayky23/Linux-Academy/releases/tag/v2.1.0
