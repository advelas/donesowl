# Sumario de funciones · DONES para Owlbear Rodeo

Resumen de todo lo que hace la extensión. El detalle de cada función está en el [manual de usuario](README.md).

## Ficha del personaje

- Nombre e imagen del personaje (JPG, PNG o WebP, con recorte y reducción automáticos).
- Estadísticas editables: Características, Aptitudes, Habilidades y Combate.
- Medidores de **Resistencia física, energética y mental**, **Salud** y **Salud mental**, con valor actual, máximo editable y color a gusto.
- Campo de cambio que lee expresiones con `+` y `-` (`5`, `+3`, `+4-2`). Sin signo, resta.
- Los valores nunca bajan de 0 ni superan el máximo.
- **Penalizadores de salud**: -2 al perder un tercio y -5 al perder dos tercios, tanto en Salud como en Salud mental.
- **HP Extra** sin máximo, que solo se suma y absorbe daño antes que los medidores que protege (FIS, ENE y/o MEN). FIS y ENE también protegen la Salud, y MEN la Salud mental.
- Reinicio de la ficha con confirmación en dos toques.
- Guardado automático en el navegador, por sala.
- Hoja y panel ancho, de dos columnas, con estilo propio de la hoja de personaje DONES.

## Importación desde Excel

- Botón para importar la hoja de cálculo (`.xlsx`, `.xlsm` o `.csv`).
- Lee la pestaña "Lista de cálculo" (también si está oculta) por nombre de dato, y completa estadísticas y máximos de los medidores.
- Conserva el daño ya recibido al reimportar.

## Tiradas (con Dice+)

- Sección **Tirada** con selección por clic: una Característica o Aptitud y una Habilidad, con resaltado al pasar y al seleccionar.
- Casillas de bonificadores y penalizadores con expresiones.
- Comando `3d10dl1dh1 + base + habilidad + bonificadores − penalizadores`, con vista previa antes de tirar.
- Penalizadores de salud aplicables automáticamente (se pueden desmarcar).
- Botones rápidos de **PSIQUE**, **DON** e **INICIATIVA**.
- Elección de quién ve la tirada: Todos, Solo yo, GM y yo, o Solo GM.
- Último resultado visible en la ficha y aviso si Dice+ no está instalado.

## Reacciones

- Casilla de **Reacción** con estado: el jugador solo puede activarla y solo el GM puede devolverla.
- Notificación a toda la sala al usarla.
- **Cola numerada** por orden de llegada, con *Resolver*, *Reabrir* y *Devolver* para el GM. Está **solo en la pestaña Enfrentamiento**.
- Resaltado en amarillo de quien la usó.
- Botón **Nuevo ciclo** del GM para limpiar cola y reacciones, también solo en Enfrentamiento.
- **Recuperación automática** al empezar el turno de cada jugador.
- En el **ciclo 1, todos empiezan sin reacción** y la recuperan al empezar su turno.

## Party

- Tarjetas en vivo de cada jugador con retrato, nombre, medidores, penalizadores y qué protege el HP Extra.
- Opción de cada jugador de compartir o no su ficha con la party.
- **Ficha detallada para el GM**: desplegable para ver la hoja completa de cualquier jugador, incluso de quienes no la comparten.
- Las fichas viajan ofuscadas para que no se lean a simple vista (no es cifrado seguro).

## Enfrentamiento

- **Menú de clic derecho** sobre un token: *Añadir a iniciativa* (con ventana para escribir el valor) y *Tirada de iniciativa* (por Dice+, con bonificadores y penalizadores).
- **Orden de acción** por iniciativa, con número, imagen del token, nombre y valor.
- **Turnos y ciclos**: flechas anterior y siguiente para el GM, botón *Ciclo X* con menú para ajustarlo y paso automático al ciclo siguiente cuando termina el último turno.
- Botón rojo **Finalizar turno** para los jugadores, activo solo en su turno.
- Cola de reacciones y turno actual a la vista de todos.
- Notificaciones de turno ("Turno de…", "¡Es tu turno!") y de entrada a la iniciativa.
- Quitar participantes y terminar el enfrentamiento, con confirmación.

## Estados

- **22 estados** de la tabla de reglas, en cuatro niveles (T1 a T4) con su color.
- Botón **+** en cada personaje de la iniciativa para aplicar un estado; pueden hacerlo el GM y los jugadores.
- **Barra buscadora** en el menú de estados: filtra al escribir, sin importar mayúsculas ni tildes, y *Enter* aplica el primero.
- Íconos junto al personaje, con **stacks** (×N) y **ciclos restantes**, y descripción al tocarlos.
- **Íconos sobre el token en el mapa**, en cuadrícula desde arriba a la izquierda como Condition Markers, que se mueven con él.
- **Panel de estados encima del token** al seleccionarlo (o con clic derecho → *Ver estados*): ícono, nombre, stacks, duración y descripción de cada estado.
- El nombre del personaje en la iniciativa sale de la **etiqueta del token**.
- **Duración por ciclo definida por quien pone el efecto**: baja 1 ciclo al empezar su turno y desaparece al llegar a 0.
- **Estados apilables** (Quemado, Intimidado y Encantado vienen así), con máximo configurable.
- Control del GM sobre cada estado puesto: quitar, restar un stack o cambiar la duración.
- Un **ícono SVG por estado** en la carpeta `estados/`.
- **Lista privada del GM**: los estados que crea el GM no aparecen en el menú de los jugadores y solo el GM los aplica; una vez colocados, los ve toda la sala.
- **Panel de administración del GM**: editar duración, apilable y máximo, activar o desactivar estados y **crear estados propios**, con ícono elegido desde la biblioteca de Owlbear.

## Otros

- Logo, favicon e ícono propios de DONES.
- Notificaciones a toda la sala mediante un segundo plano que escucha mientras el panel está cerrado.
- Modo GM sin ficha propia: solo ve Party y Enfrentamiento.
