# ¿Vas o no vas?

Juego de doce maletines para jugar en grupo: una pantalla para la tele y los celulares de los demás como control. Salió de la feria navideña y ahora es un juego aparte, sin nada de la feria.

**Entradas**

- **Participante:** escribe su nombre y ya está adentro. Si le toca, escoge en su celular.
- **Presentador:** dirige la partida: confirma cada paso, llama a La Banca y enseña la oferta. Lo acepta el organizador.
- **Organizador:** ve quién entró, agrega a quien no trae celular, escoge quién presenta y cambia los montos. Si nadie presenta, dirige él.

**Cómo se arma una partida**

1. En una computadora conectada a la tele se abre `tele.html` y se toca «Encender la tele». Sale un código QR.
2. El primero que lo escanea y toca «Organizador» se queda con el lugar.
3. Los demás lo escanean y escriben su nombre.

También se puede sin tele: «Organizador» → «Hacer un juego nuevo», y los demás entran con el código de 4 letras.

## Archivos

- `index.html`, `estilo.css`, `app.js`: el celular (entrada y los tres papeles). `mueve.js` son sus animaciones: todas salen del reloj del juego, para que vayan parejas con la tele y no parpadeen. Las imágenes de `objetos/` salieron del mismo escenario 3D.
- `tele.html`, `tele.css`, `tele.js`: la tele. `foro.js` decide qué se ve y qué suena; `foro3d.js` es el escenario 3D ya compilado (three.js, licencia MIT).
- `pantalla.html`: lo que se manda al Chromecast, un marco con `tele.html` adentro.
- `datos.js`: montos, pasos del juego y conexión a la base. `sonido.js` y `sonidos/`: música y efectos.
- `qr.js`: dibuja los códigos QR. `lector.js`: lee el QR del Wi-Fi; ese QR se guarda solo en la computadora, nunca aquí.
- `config.js`: conexión a Firebase. `database.rules.json`: reglas de la base (Realtime Database). Se entra sin cuenta, con acceso anónimo.

Cada juego vive en `juegos/CÓDIGO`. Se lee solo con su código y a los 3 días sin uso ya nadie puede verlo. El organizador también lo puede borrar desde «Ajustes».

## Publicar cambios

Lo que se sube a `main` se publica solo en GitHub Pages. Con cada versión nueva hay que subir el mismo número en `version.txt` y en los `?v=` de `index.html` y `tele.html`: la tele y los celulares lo revisan solos y se actualizan cuando no hay una partida en curso. Si cambian las reglas, hay que publicarlas en Firebase.
