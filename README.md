# DONES · Ficha de personaje para Owlbear Rodeo

Extensión para [Owlbear Rodeo](https://www.owlbear.rodeo/) que lleva el control del personaje de cada jugador, muestra el estado de toda la party y gestiona el enfrentamiento (iniciativa, turnos, ciclos, reacciones y estados).

> Para un resumen rápido de todo lo que hace, mira [FEATURES.md](FEATURES.md).

## Contenido

1. [Instalación](#1-instalación)
2. [Requisitos](#2-requisitos)
3. [Cómo está organizada](#3-cómo-está-organizada)
4. [Mi ficha (jugadores)](#4-mi-ficha-jugadores)
5. [Importar la hoja de Excel](#5-importar-la-hoja-de-excel)
6. [Tiradas con Dice+](#6-tiradas-con-dice)
7. [Reacción](#7-reacción)
8. [Party](#8-party)
9. [Enfrentamiento](#9-enfrentamiento)
10. [Estados](#10-estados)
11. [Guía rápida para el GM](#11-guía-rápida-para-el-gm)
12. [Dónde se guardan los datos y privacidad](#12-dónde-se-guardan-los-datos-y-privacidad)
13. [Problemas frecuentes](#13-problemas-frecuentes)
14. [Estructura del repositorio](#14-estructura-del-repositorio)
15. [Limitaciones conocidas](#15-limitaciones-conocidas)

---

## 1. Instalación

1. Abre Owlbear Rodeo y entra a tu perfil (arriba a la derecha).
2. Ve a **Extensions** y pulsa **Add Extension**.
3. Pega este enlace y confirma:

   ```
   https://advelas.github.io/donesowl/manifest.json
   ```

4. Solo el dueño de la sala instala la extensión.

### Actualizar a una versión nueva

1. Sube los archivos nuevos al repositorio y espera uno o dos minutos a que GitHub Pages los publique.
2. Recarga Owlbear con **Ctrl + F5**.
3. Si algo no cambia, quita la extensión y vuelve a agregarla con el mismo enlace: Owlbear guarda el manifest en caché.

El segundo plano (`background.html`) solo se carga al agregar la extensión, así que tras actualizarlo conviene quitarla y volver a agregarla.

## 2. Requisitos

- **Un GM conectado.** La cola de reacciones, el orden de iniciativa y los estados los escribe el navegador del GM. Si el GM no tiene la sala abierta, esas acciones no se registran.
- **[Dice+](https://dice-plus.missinglinkdev.com/manifest.json)** instalado en la sala para las tiradas y la tirada de iniciativa. Sin Dice+ la extensión avisa y no tira.
- Todos los participantes deben tener la **misma versión** de la extensión (recargar con Ctrl + F5 tras cada actualización).

## 3. Cómo está organizada

La extensión se abre como un panel ancho con tres pestañas:

| Pestaña | Para quién | Qué muestra |
|---|---|---|
| **Mi ficha** | Jugadores | Tu personaje: estadísticas, medidores, tirada y reacción |
| **Party** | Todos | Una tarjeta por jugador (y la ficha detallada, para el GM) |
| **Enfrentamiento** | Todos | Iniciativa, turno, ciclo, cola de reacciones y estados |

Si eres **GM** no tienes ficha: no ves la pestaña *Mi ficha* y no se publica nada tuyo.

Además, al hacer **clic derecho sobre un token** aparecen dos opciones nuevas (ver [Enfrentamiento](#9-enfrentamiento)).

---

## 4. Mi ficha (jugadores)

### 4.1 Nombre e imagen

- Escribe el nombre de tu personaje en el campo superior.
- Pulsa el recuadro de la imagen para subir un retrato (JPG, PNG o WebP). Se recorta en cuadrado y se reduce de tamaño automáticamente.

### 4.2 Estadísticas

El panel izquierdo reúne las estadísticas de tu hoja:

- **Características:** Vigor, Psique, Don.
- **Aptitudes:** Física, Mental, Social.
- **Habilidades:** Atletismo, CC, Rango, Percepción, Cultura, Análisis, Subterfugio, Carisma, Presencia.
- **Combate:** Iniciativa, Movimiento, Defensa CC, Defensa rango, Defensa mental.

Los valores se escriben a mano o se traen desde tu Excel ([sección 5](#5-importar-la-hoja-de-excel)). Cada cambio se guarda solo.

### 4.3 Medidores

El panel derecho tiene seis medidores:

- Resistencia física, Resistencia energética y Resistencia mental.
- Salud y Salud mental.
- HP Extra.

Cada uno muestra su valor actual sobre el máximo (por ejemplo, `45 / 60`) y tiene:

- Un **campo de cambio** con el botón ☑️ (también funciona con Enter).
- Un campo **Máx** para fijar el máximo. Si lo cambias, el valor actual se ajusta por la diferencia, así que conservas el daño que ya tenías.
- Un **selector de color**.

#### Cómo escribir un cambio

El campo entiende sumas y restas. **Un número sin signo resta**, porque lo normal es recibir daño.

| Escribes | Resultado |
|---|---|
| `5` | resta 5 |
| `+3` | suma 3 |
| `-2` | resta 2 |
| `+4-2` | suma 2 |
| `5+3` | resta 2 (el primer número sin signo resta) |

Los espacios se ignoran y solo se aceptan números enteros. Si la expresión no es válida, avisa y no cambia nada. El valor nunca baja de 0 ni supera el máximo, aunque escribas `+50`.

#### Penalizadores de Salud y Salud mental

La barra tiene marcas a un tercio y a dos tercios:

| Salud perdida | Penalizador |
|---|---|
| Menos de un tercio | ninguno |
| Un tercio o más | **-2** |
| Dos tercios o más | **-5** (se mantiene si llegas a 0) |

El penalizador se ve en la etiqueta del medidor y en la pestaña Party.

### 4.4 HP Extra

Es un colchón que absorbe daño antes que tus resistencias y tu salud.

- **Solo se suma.** En su campo, un número sin signo también suma (`5` y `+5` son lo mismo). No tiene máximo. Si intentas restarle, lo rechaza y avisa: el HP Extra se gasta solo al recibir daño.
- **Protege:** marca **FIS**, **ENE** y/o **MEN**. Puedes marcar una, dos o las tres.

Cuando recibes daño en un medidor protegido y tienes HP Extra, el daño se resta primero del HP Extra y el sobrante pasa al medidor.

| Casilla marcada | Protege |
|---|---|
| **FIS** | Resistencia física y **Salud** |
| **ENE** | Resistencia energética y **Salud** |
| **MEN** | Resistencia mental y **Salud mental** |

Si marcaste FIS y ENE, el HP Extra protege la Salud una sola vez.

**Ejemplo:** tienes 12 de HP Extra con ENE marcada y recibes `15` en Resistencia energética. El HP Extra queda en 0 y la resistencia pierde 3. Aparece el aviso *"HP Extra absorbió 12; 3 pasan a Resistencia energética"*.

La recuperación nunca pasa por el HP Extra.

### 4.5 Compartir mi ficha

La casilla **Compartir mi ficha con la party** decide si los demás jugadores ven tus medidores. Si la desmarcas, en la pestaña Party aparecerás como *"No compartió su ficha"*. **El GM siempre la ve**, aunque no la compartas.

### 4.6 Reiniciar ficha

Borra todo: nombre, imagen, estadísticas y medidores. Pide confirmación en dos toques: el botón cambia a *"¿Seguro? Se borra toda la ficha. Toca otra vez"* y, si no lo tocas de nuevo en 5 segundos, se cancela.

---

## 5. Importar la hoja de Excel

El botón **Importar hoja (Excel o CSV)** está al pie de *Mi ficha*.

1. Pulsa el botón y elige tu archivo `.xlsx` (también acepta `.xlsm` y `.csv`).
2. La extensión busca la pestaña **Lista de cálculo** (cualquier pestaña cuyo nombre contenga "lista"), lee la **columna A** (nombre del dato) y la **columna B** (valor) y completa tu ficha.
3. Aparece el aviso *"Hoja importada: N valores"*.

**Funciona también si la pestaña está oculta**, así que puedes ocultarla para que los jugadores no rompan los valores.

### Qué se carga

| Columna A del Excel | Destino |
|---|---|
| VIGOR, PSIQUE, DON | Características |
| FISICA, MENTAL, SOCIAL | Aptitudes |
| ATLETISMO, CC, RANGO, PERCEPCION, CULTURA, ANALISIS, SUBTERFUGIO, CARISMA, PRESENCIA | Habilidades |
| INICIATIVA, MOV, DEF CC, DEF RAN, DEF MEN | Combate |
| **R.FIS, R.ENE, R.MEN, SALUD, SALUD MEN** | **Máximo** de cada medidor |

Si ya habías recibido daño, se conserva al importar de nuevo.

### Consejos

- Guarda el archivo con los valores calculados. Si una celda con fórmula sale vacía, ábrelo en Excel o Drive y guárdalo antes de importar.
- Un CSV solo trae una pestaña. El `.xlsx` es más seguro.
- Los datos que no estén en la hoja no se importan. Siempre puedes editar los valores a mano después.

---

## 6. Tiradas con Dice+

La sección **Tirada** está debajo de las habilidades. Las tiradas se hacen con [Dice+](https://dice-plus.missinglinkdev.com/manifest.json), que debe estar instalado en la sala.

### 6.1 Tirada de Característica/Aptitud + Habilidad

1. **Haz clic** en una Característica o Aptitud y en una Habilidad de la hoja. Al pasar el ratón se iluminan y al seleccionarlas se resaltan en naranja. Solo puedes elegir **una de cada grupo**; si eliges otra del mismo grupo, reemplaza a la anterior. Volver a hacer clic la quita.
2. Las dos primeras casillas de la sección *Tirada* muestran lo que elegiste. Las otras dos son:
   - **Bonificadores:** acepta `2`, `+2` o sumas como `2+1`.
   - **Penalizadores:** se escriben como número positivo (`1`, `1+2`) y se restan.
3. Pulsa **Tirar**.

El comando que se envía es:

```
3d10dl1dh1+CARACTERÍSTICA/APTITUD+HABILIDAD+BONIFICADORES-PENALIZADORES
```

Debajo de las casillas puedes ver el comando completo antes de tirar. Los términos en cero se omiten.

### 6.2 Penalizadores automáticos

Hay dos casillas con el penalizador actual (*"Salud: -2"*, *"Salud mental: sin penalizador"*). Vienen **marcadas por defecto** y se suman a la casilla de penalizadores. Desmárcalas si prefieres aplicarlos a mano.

### 6.3 Tiradas rápidas

Los botones **PSIQUE**, **DON** e **INICIATIVA** muestran su valor y reemplazan la parte de característica y habilidad:

```
3d10dl1dh1+VALOR+BONIFICADORES-PENALIZADORES
```

### 6.4 Visible para

Elige quién ve la tirada: **Todos**, **Solo yo**, **GM y yo** o **Solo GM**.

El resultado aparece en el panel de Dice+ y también como *"Última tirada"* debajo de los botones.

---

## 7. Reacción

Debajo de tu nombre está la casilla **Reacción**.

- Al marcarla, todos reciben una notificación: *"Personaje usó su reacción"* (con el nombre de tu personaje o, si no tienes, el de tu usuario).
- **Solo puedes activarla.** Una vez marcada queda bloqueada y muestra *"Reacción usada (n.º 2)"*, con tu posición en la cola.
- **Solo el GM puede devolvértela** (botón *Devolver*). Recibes el aviso *"El GM te devolvió tu reacción"*.
- Si no se registra en 5 segundos (por ejemplo, porque no hay un GM conectado), la casilla se libera y avisa.

### Recuperación automática por turno

La reacción se recupera **cada vez que empieza tu turno**.

- **En el ciclo 1, todos empiezan sin reacción.** La casilla aparece bloqueada con el texto *"Reacción (se activa al empezar tu turno)"* y se activa cuando le llega el turno a cada uno. Quien actúa primero la tiene desde el inicio.
- Desde el ciclo 2, si habías usado tu reacción, vuelve a estar disponible cuando empieza tu turno. Recibes el aviso *"Tu reacción está disponible: empezó tu turno"*.
- Quien se añade a la iniciativa a mitad del ciclo 1 queda sin reacción hasta su turno. Quien entra en el ciclo 2 o después no queda bloqueado.
- Retroceder el turno con la flecha izquierda **no** restaura reacciones.
- Al terminar el enfrentamiento se quitan todos los bloqueos.

---

## 8. Party

### 8.1 Reacciones

La cola de reacciones y el botón para limpiarlas **no están en Party**: viven solo en la pestaña [Enfrentamiento](#9-enfrentamiento). Aquí, quien tiene la reacción usada se ve resaltado en amarillo en su tarjeta.

### 8.2 Tarjetas de jugadores

Cada jugador que comparte su ficha aparece con su miniatura, su nombre y sus medidores, que se actualizan en vivo. Se muestra el penalizador de salud cuando corresponde y, en el HP Extra, qué protege (por ejemplo *"Protege: FIS / ENE"*). Tu propia tarjeta aparece primero, marcada con *"(tú)"*.

Quien tiene la reacción usada aparece **resaltado en amarillo** con la etiqueta *Reacción*, esté resuelta o no.

Solo aparecen los jugadores **conectados**: si alguien se desconecta, su tarjeta desaparece hasta que vuelva.

### 8.3 Ficha detallada (GM)

El GM tiene un desplegable **Ficha detallada** para elegir un jugador y ver su hoja completa en solo lectura: retrato, nombre, todas las estadísticas, los seis medidores con sus barras, penalizadores, qué protege el HP Extra y si tiene la reacción usada.

- El GM ve **todas** las fichas. Las que el jugador no comparte con la party aparecen marcadas como *"· oculta"*.
- Si un jugador aún no actualizó la extensión, el GM ve *"Sin datos todavía. Debe recargar la extensión"*.
- Es solo lectura: el GM no modifica fichas desde aquí.

---

## 9. Enfrentamiento

### 9.1 Meter a alguien en la iniciativa

Haz **clic derecho sobre un token de personaje** y elige:

- **Añadir a iniciativa:** abre una ventana con el nombre y la imagen del token y un campo numérico. Al confirmar, entra a la cola con ese valor.
- **Tirada de iniciativa:** lanza por Dice+ `3d10dl1dh1+INICIATIVA`, con tus bonificadores y penalizadores (incluidos los de salud), y usa el total como valor en la cola. Necesita que tengas cargada tu Iniciativa.
- **Ver estados:** muestra encima del token sus estados con su descripción (ver [Estados](#10-estados)).

El nombre del personaje es la **etiqueta del token** (si no tiene, se usa el nombre de la ficha y, en último caso, el nombre de la imagen). Cada token cuenta una sola vez: si lo añades de nuevo, se actualiza su valor. Quien lo añade queda como dueño de ese token para el botón *Finalizar turno*.

### 9.2 La pestaña

- **Orden de acción**, de mayor a menor iniciativa, con número, imagen del token, nombre y valor. Si hay empate, actúa primero quien entró antes.
- El **turno actual** va resaltado en naranja. Quien tiene la reacción usada se ve en amarillo y quien aún no la tiene muestra *"sin reacción"*.
- La **cola de reacciones**, numerada por orden de **llegada al GM** (no depende del reloj de cada dispositivo). Las **resueltas** aparecen tachadas y en gris. Solo está en esta pestaña.
- No muestra resistencias ni HP Extra.
- Notificaciones para todos: *"Turno de Kira · Ciclo 3"*, un aviso especial para el dueño (*"¡Es tu turno!"*) y *"X entra en iniciativa: 14"*.

### 9.3 Controles del GM

- **◀ Ciclo X ▶**: las flechas pasan al turno anterior o siguiente. Al terminar el turno del último de la fila se pasa solo al ciclo siguiente. Si vuelves atrás desde el primero, regresas al ciclo anterior.
- Pulsa **Ciclo X** para abrir un menú con el número y dos flechas y modificar el ciclo a gusto.
- **✕** junto a cada personaje lo quita de la iniciativa.
- **Nuevo ciclo: limpiar cola y reacciones** vacía la cola y devuelve las reacciones de todos (pide confirmación en dos toques).
- **Terminar enfrentamiento** vacía la iniciativa (pide confirmación en dos toques).

### 9.4 Controles del jugador

Los jugadores solo ven un botón rojo con el texto **Finalizar turno**. Está activo únicamente cuando es el turno de uno de sus tokens; al pulsarlo, el turno pasa al siguiente personaje.

---

## 10. Estados

Los estados (Aturdido, Paralizado, Quemado…) se aplican desde la pestaña **Enfrentamiento**.

### 10.1 Aplicar un estado

1. Pulsa el botón **+** del personaje objetivo. Cada personaje de la lista tiene el suyo.
2. Busca el estado en la **barra buscadora** del menú: escribe parte del nombre (no importan las mayúsculas ni las tildes) y se muestran solo los que coinciden. **Enter** aplica el primer resultado.
3. O elige uno de la lista. Cada uno muestra su ícono con el color de su nivel (T1 verde, T2 verde amarillento, T3 amarillo, T4 naranja).
4. Pueden hacerlo el GM y los jugadores.

**Quién lo aplica:** un jugador siempre aplica con su propio token. El GM elige en el menú quién lo aplica (por defecto, a quien le toca el turno).

### 10.2 Ver y gestionar los estados puestos

Los estados se ven en la lista y también **sobre el token, en el mapa**, como en la extensión Condition Markers: los íconos se colocan sobre el propio personaje, en cuadrícula desde la esquina superior izquierda (con un mínimo de 5 por lado) y se mueven con él. Los dibuja el navegador del GM, así que necesita estar conectado. En el mapa no se muestran los stacks ni la duración; esos datos están en la pestaña y en el panel.

**Panel de estados sobre el token.** Al **seleccionar un token** que tiene estados, aparece encima de él un panel con cada estado: ícono, nombre, stacks, duración restante, quién lo puso y su **descripción** (el tooltip). También se abre con clic derecho → **Ver estados**. Se cierra al deseleccionar. Funciona igual con los estados que crea el GM y con sus íconos de la biblioteca.

Los estados aparecen como íconos junto al personaje. Si son apilables muestran **×N** y si tienen duración muestran los **ciclos restantes**. Al tocar uno se ven su descripción y quién lo puso.

El GM, además, puede **quitarlo**, restar un stack, o subir y bajar su duración, o dejarla **variable**.

### 10.3 Lista privada del GM

Lo único privado es la **lista de estados que crea el GM**: esos estados no aparecen en el menú de los jugadores, así que no pueden ver qué más puede aplicar un NPC. Solo el GM puede aplicarlos.

Una vez **colocados**, en cambio, todos los ven: en la lista, sobre el token y en el panel de estados. Si quieres que un estado propio esté en el menú de los jugadores, desmarca **Privado** en el panel de administración. Los 22 estados incluidos son siempre públicos.

### 10.4 Duración

- La duración **la define quien pone el efecto**. Cuando empieza el turno de ese personaje, los estados que puso con duración bajan 1 ciclo y los que llegan a 0 desaparecen (en el mismo momento en que recupera la reacción).
- Un *Paralizado* puesto por Ana dura hasta que vuelve a empezar el turno de Ana.
- Los estados de duración variable no bajan solos: los quita el GM.
- Al terminar un estado todos reciben un aviso. Si quitas a alguien de la iniciativa, se borran los estados que puso y los que tenía.
- Si se aplica de nuevo el mismo estado al mismo personaje, no se duplica: renueva la duración o, si es apilable, suma un stack (hasta su máximo).

### 10.5 Catálogo incluido

| Nivel | Estado | Duración | Apilable |
|---|---|---|---|
| T1 | Aturdido | 1 ciclo | no |
| T1 | Congelado | 7 ciclos | no |
| T1 | Paralizado | 1 ciclo | no |
| T2 | Confundido | variable | no |
| T2 | Dormido | variable | no |
| T2 | Quemado | variable | sí (máx. 10) |
| T2 | Cegado | 1 ciclo | no |
| T2 | Enfermizo | 1 ciclo | no |
| T2 | Desconcertado | 2 ciclos | no |
| T2 | Atemorizado | 1 ciclo (instantáneo) | no |
| T2 | Sangrado | variable | no |
| T2 | Ralentizado | variable | no |
| T3 | Deslumbrado | 2 ciclos | no |
| T3 | Indefenso | 1 ciclo | no |
| T3 | Agarrado | variable | no |
| T3 | Agarrando | variable | no |
| T3 | Postrado | variable | no |
| T3 | Inmovilizado | 1 ciclo | no |
| T4 | Desprevenido | variable | no |
| T4 | Cayendo | variable | no |
| T4 | Intimidado | variable | sí (máx. 3) |
| T4 | Encantado | variable | sí (máx. 3) |

La descripción de cada efecto se ve en la propia extensión, al pasar el ratón sobre el estado en el menú o al tocarlo una vez puesto.

### 10.6 Administrar estados (GM)

El botón **Administrar estados**, al final de la pestaña Enfrentamiento, abre la lista completa. Ahí puedes:

- Cambiar la **duración** en ciclos (vacío = variable).
- Marcar si un estado es **apilable** y con qué **máximo**.
- **Activar o desactivar** cada estado (uno desactivado no aparece en el menú).
- **Crear estados propios**: nombre, nivel (T1 a T4), duración, apilable, **privado** (la lista queda oculta a los jugadores; marcado por defecto), descripción e ícono.

### 10.7 Íconos

- Los estados incluidos usan los SVG de la carpeta [`estados/`](estados/), uno por estado, más `_default.svg` para los que no tienen ícono. En el mapa se dibujan sus versiones PNG de [`estados/png/`](estados/png/).
- Para un **estado propio**, el botón *Ícono de mi biblioteca* abre tu biblioteca de Owlbear con la búsqueda **"estado"** ya escrita. Sube allí tus imágenes (por ejemplo en una carpeta llamada "estados") y elígelas desde el botón.
- Si Owlbear no acepta SVG en tu biblioteca, usa PNG.

---

## 11. Guía rápida para el GM

| Quiero… | Dónde |
|---|---|
| Ver la hoja completa de un jugador | Party → **Ficha detallada** |
| Devolver una reacción | Enfrentamiento → **Devolver** |
| Marcar una reacción como atendida | **Resolver** (y **Reabrir** para deshacer) |
| Limpiar todas las reacciones | Enfrentamiento → **Nuevo ciclo: limpiar cola y reacciones** |
| Meter a un NPC en la iniciativa | Clic derecho en su token → **Añadir a iniciativa** |
| Pasar de turno | Enfrentamiento → ◀ ▶ |
| Cambiar el número de ciclo | Enfrentamiento → **Ciclo X** |
| Poner un estado | Enfrentamiento → **+** del personaje |
| Quitar un estado o cambiar su duración | Tocar el estado |
| Crear un estado que los jugadores no tengan en su lista | Administrar estados → nuevo estado (privado por defecto) |
| Ver la descripción de los estados de un token | Seleccionar el token, o clic derecho → **Ver estados** |
| Crear o editar estados | Enfrentamiento → **Administrar estados** |
| Terminar el combate | Enfrentamiento → **Terminar enfrentamiento** |

Como GM no tienes ficha: solo ves *Party* y *Enfrentamiento*.

---

## 12. Dónde se guardan los datos y privacidad

- **Tu ficha** (nombre, imagen, estadísticas, medidores, selección de tirada) se guarda automáticamente **en el navegador**, por separado para cada sala.
- No se sincroniza entre dispositivos: si abres Owlbear en otro navegador o equipo, tendrás una ficha vacía. Si borras los datos del navegador, pierdes la ficha. Conserva tu Excel original para poder reimportar.
- **La cola de reacciones, la iniciativa y los estados** viven en la sala, no en tu navegador.
- Para que el GM y la party vean las fichas, estas se publican en los datos de la sala. Se **ofuscan** para que no se lean a simple vista en las herramientas de desarrollador, pero **no es un cifrado seguro**: alguien con conocimientos técnicos podría leerlas. Que un jugador no comparta su ficha la oculta de la pantalla de los demás, no garantiza privacidad real. Para una mesa de amigos suele bastar.

## 13. Problemas frecuentes

| Problema | Qué hacer |
|---|---|
| No veo los cambios tras actualizar | Recarga con Ctrl + F5. Si sigue igual, quita la extensión y vuelve a agregarla |
| No llegan las notificaciones de reacción, turno o estados | Revisa que `background.html` esté en el repositorio y que el manifest tenga `background_url`. Quita y vuelve a agregar la extensión |
| La reacción o la iniciativa no se registra | El GM no está conectado o no tiene la extensión |
| Aparece "No encuentro Dice+" | Instala Dice+ en la sala |
| No me aparece la tarjeta de un jugador | Puede estar desconectado, o haber desmarcado "Compartir mi ficha" (el GM igual la ve en *Ficha detallada*) |
| El GM ve "Sin datos todavía" | Ese jugador debe recargar con Ctrl + F5 |
| "No encontré la pestaña Lista de cálculo" | El nombre de la pestaña debe contener la palabra "lista". Un CSV solo trae una hoja |
| "No se pudo guardar en el navegador" | La imagen puede ser muy pesada. Prueba con una más liviana |
| Falta el valor de una estadística al tirar | Importa tu hoja o escribe el valor en la caja correspondiente |
| El ícono nuevo no cambia | Quita la extensión y vuelve a agregarla (caché de Owlbear) |

## 14. Estructura del repositorio

Todos los archivos van en la **raíz** del repositorio, junto a la carpeta `estados/`.

| Archivo | Para qué sirve |
|---|---|
| `manifest.json` | Datos de la extensión: nombre, ícono, tamaño del panel y segundo plano |
| `index.html` | La extensión: pestañas Mi ficha, Party y Enfrentamiento |
| `background.html` | Segundo plano: notificaciones, cola de reacciones, iniciativa, turnos, estados y menú de clic derecho |
| `prompt.html` | Ventana para escribir el valor de iniciativa |
| `tooltip.html` | Panel con los estados de un token, que aparece encima de él |
| `estados.js` | Catálogo de estados y su lógica (compartido) |
| `estados/` | Íconos SVG, uno por estado |
| `estados/png/` | Los mismos íconos en PNG, para dibujarlos sobre los tokens |
| `icon.svg` | Ícono de la extensión en la barra de Owlbear |
| `init-add.svg`, `init-roll.svg`, `ver-estados.svg` | Íconos del menú de clic derecho |
| `logo.png` | Logo del encabezado |
| `favicon.png`, `favicon.ico` | Favicon del sitio |

## 15. Limitaciones conocidas

- Las reacciones, la iniciativa y los estados dependen de mensajes entre navegadores y de que haya un GM conectado.
- **Token asignado:** Owlbear no sabe qué token es de quién. El menú de clic derecho aparece en cualquier token de personaje, y quien añade un token a la iniciativa queda como su dueño.
- El token necesita una imagen con dirección web para verse en la iniciativa; si no, se ve un recuadro vacío.
- La lista privada de estados del GM se oculta en la pantalla de los jugadores, pero los datos viajan por la sala como el resto: no es privacidad real frente a alguien con conocimientos técnicos.
- Los jugadores no pueden editar la ficha de otros, y el GM ve las fichas pero no las modifica desde la extensión.
- Alguien con conocimientos técnicos podría enviar mensajes falsos o leer fichas ocultas (ver [sección 12](#12-dónde-se-guardan-los-datos-y-privacidad)).
- Hacen falta navegadores actuales; las fuentes (Bangers y Oswald) se cargan desde Google Fonts y, si no cargan, se usan tipografías de reemplazo.
