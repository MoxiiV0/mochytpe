# Mochytype

Editor de texto en español con papel claro u oscuro y sonidos de escritura.
HTML, CSS y JavaScript sin dependencias de ejecución ni compilación.

En Windows, haz doble clic en `iniciar.bat` (abre el navegador y el servidor).
También puedes ejecutar desde esta carpeta `python -m http.server 8080 --bind 127.0.0.1`
y abrir http://localhost:8080 en un navegador actualizado. El servidor HTTP
permite cargar los archivos de audio con `fetch`.

- **Nuevo** crea un documento y **Documentos** recupera los anteriores.
- Pulsa el título para editarlo. Enter pasa al cuerpo.
- El botón inferior derecho activa la concentración. Esc vuelve al editor completo.
- El botón de sonido permite probar y elegir perfiles. La lluvia se sintetiza
  con Web Audio. Las grabaciones de teclas están en [sounds](sounds/CREDITS.txt).
- **Ajustes** permite descargar el texto en formato TXT.

El guardado usa `localStorage` por navegador, perfil, dominio y puerto. Borrar
los datos del sitio también elimina los documentos. Descarga una copia de
los textos importantes. El audio de escritura depende de eventos de teclado
reales; algunos teclados virtuales solo envían cambios de texto.
