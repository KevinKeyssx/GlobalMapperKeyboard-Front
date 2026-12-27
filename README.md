# Global Mapper Keyboard

Editor visual **local-first** en el navegador para configurar, probar y documentar mapas de teclas en teclados mecánicos y ergonómicos divididos (*split*).

## ¿Para qué sirve?

Global Mapper Keyboard te permite gestionar el keymap de tu teclado sin tener que editar código Devicetree a mano:

- **Editar teclas en caliente por USB** usando el protocolo oficial de ZMK Studio.
- **Importar y exportar archivos `.keymap`** de forma segura sin perder tus definiciones previas (*lossless*).
- **Visualizar todas las capas** en una sola pantalla e identificar de inmediato qué tecla activa cada capa.
- **Probar teclas, símbolos y atajos al instante** con resaltado en vivo sobre el teclado visual.
- **Crear macros** paso a paso o grabándolas desde tu teclado físico.
- **Exportar un PDF de referencia** en alta resolución (1 capa por página) para memorizar tu distribución.

## Finalidad y visión

La finalidad del proyecto es evolucionar hacia un **mapeador global unificado** para teclados programables, ofreciendo una interfaz moderna, visual y rápida desde el navegador sin depender de servidores externos.

- **Soporte actual:** **ZMK** y **ZMK Studio** (Live USB vía Web Serial).
- **Hoja de ruta:** compatibilidad futura con **QMK**, **VIA** y **Vial**.

## Características principales

- **Conexión Live USB (ZMK Studio):** lee tu teclado por puerto serie USB, permite cambiar teclas y nombres de capa en caliente, guarda cambios en la memoria del dispositivo y soporta desbloqueo (`&studio_unlock`).
- **Modo Offline (`.keymap`):** importa tu archivo `.keymap`, edítalo visualmente y copia o descarga el código generado conservando *preamble*, *postamble* y *behaviors* personalizados.
- **Layouts físicos incluidos:**
  - `Charybdis Mini 42`
  - `Charybdis Mini 36`
  - `Corne 42`
  - `Corne 36`
  - `Sweep 34`
  - Incluye botón para espejar la posición visual del trackball (**Izquierda / Derecha**) y selector de idioma visual (**ES**, **LATAM**, **US**).
- **Dos modos de vista:**
  - **Una capa:** vista principal con aura sutil, inspector de tecla seleccionada y **Zona de prueba** interactiva.
  - **Todas:** cuadrícula con todas las capas visibles al mismo tiempo y botón **Enfocar** para abrir cualquiera en grande.
- **Resaltado de teclas activadoras de capa:** en capas secundarias, las teclas que las activan se destacan con el color de la capa e indican su modo (`Mantener`, `1 Toque`, `Toggle`, `Ir a` o `Combo`). Funciona en vista individual, vista cuadrícula y PDF.
- **Panel inferior desplegable (*drawer*):**
  - **Teclado Standard:** teclas F1–F24 arriba, alfanuméricas, navegación, numpad, modificadores combinables y modos `Tap (&kp)`, `Mod-Tap (&mt)` y `Layer-Tap (&lt)`.
  - **Capas:** acciones `&mo`, `&lt`, `&to`, `&tog`, `&sl`.
  - **Mouse y Trackball:** clics, movimiento y scroll.
  - **Media y Sistema:** volumen, reproducción, brillo, navegación, Bluetooth (`&bt`) y sistema (`&bootloader`, `&sys_reset`).
  - **Macros:** constructor visual y grabador desde teclado físico (modos un toque, repetición y mantener/soltar).
  - **Custom:** asignación rápida de *behaviors* y macros compilados.
- **Exportación a PDF en 1 clic:** genera un PDF A4 horizontal en modo oscuro con 1 capa por hoja en alta resolución (`pixelRatio: 4`).
- **Productividad y seguridad:** validador de errores en tiempo real, historial **Deshacer / Rehacer** (`Ctrl+Z` / `Ctrl+Y` / `Ctrl+Shift+Z`) y autoguardado en `localStorage`.

## Requisitos

- **Node.js** 20 o superior.
- **pnpm** instalado globalmente.
- **Google Chrome** o **Microsoft Edge** (requerido para **Live USB / Web Serial API**).

## Instalación y uso local

```bash
pnpm install
pnpm dev
```

Otros comandos útiles:

```bash
# Ejecutar pruebas unitarias
pnpm test

# Verificar tipos y compilar para producción
pnpm run build

# Previsualizar el build de producción
pnpm run preview
```

## ¿Cómo se usa?

### 1. Editar en caliente por USB (ZMK Studio)
1. Conecta el lado principal de tu teclado ZMK al computador por USB (cierra otras pestañas que usen el puerto serie, como `zmk.studio`).
2. Haz clic en **Conectar USB** en la barra superior y elige el puerto de tu teclado.
3. Si el teclado aparece bloqueado, pulsa tu tecla o combo `&studio_unlock`.
4. Selecciona cualquier tecla del teclado visual y asígnale una nueva acción desde el panel inferior.
5. Cuando termines, haz clic en **Guardar en teclado** para persistir los cambios en su memoria.

### 2. Trabajar con archivos `.keymap` (modo Offline)
1. Pulsa **Importar** en la barra superior y pega o carga tu archivo `.keymap`.
2. Selecciona el layout físico e idioma visual (**ES**, **LATAM**, **US**).
3. Edita teclas y capas con el panel inferior (puedes activar **Auto-avance** para ir saltando automáticamente a la siguiente tecla).
4. Pulsa **Código** para revisar, copiar o descargar el archivo `.keymap` actualizado y validar que no haya errores.

### 3. Organizar capas y exportar el PDF
- En la barra de capas puedes **crear**, **renombrar** (doble clic o ícono de lápiz), **cambiar color**, **clonar** o **eliminar** capas.
- Cambia entre **Una capa** y **Todas** desde los botones de la barra de capas.
- Pulsa **PDF** (a la derecha de **Código**) para descargar automáticamente un archivo con **1 capa por hoja** en alta calidad.

## Stack tecnológico

- **Frontend:** SolidJS + TypeScript
- **Estilos:** Tailwind CSS v4
- **Build:** Vite
- **Live USB:** `@zmkfirmware/zmk-studio-ts-client` (Web Serial API)
- **Exportación PDF:** `html-to-image` + `jspdf`
- **Íconos:** `lucide-solid`
- **Testing:** Vitest
