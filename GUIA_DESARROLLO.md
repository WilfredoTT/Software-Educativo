# Guía de Desarrollo - PyQuest (Fase 3)

Esta guía detalla paso a paso los procedimientos técnicos implementados en la **Fase 3** de PyQuest para redefinir el diseño visual a un Modo Oscuro Espacial, aplicar efectos de vidrio esmerilado premium (Glassmorphism), transiciones fluidas de barrido y pantallas de carga de alta fidelidad.

---

## 1. Modo Oscuro Espacial y Sistema de Diseño

Para lograr que los componentes de vidrio translúcido destaquen con la máxima calidad visual, migramos la aplicación completa a un tema oscuro nativo.

### Variables CSS del Modo Oscuro:
Modificamos los tokens del sistema de diseño en `index.css`:
- **Fondo Espacial**: `#030712` (Negro profundo).
- **Tarjetas de Vidrio (Glassmorphism)**: `rgba(15, 23, 42, 0.55)` (azul slate oscuro translúcido con desenfoque de 16 píxeles).
- **Borde de Vidrio**: `rgba(255, 255, 255, 0.08)`. El grosor de 1px semi-transparente actúa como el reflejo físico de luz en los bordes de la tarjeta.
- **Fondo de Nebulosas**: Logrado mediante gradientes radiales fijos en el cuerpo del documento:
  ```css
  background-image: 
    radial-gradient(at 0% 0%, rgba(2, 132, 199, 0.15) 0px, transparent 40%),
    radial-gradient(at 100% 100%, rgba(99, 102, 241, 0.15) 0px, transparent 45%);
  ```

### Resplandor de Variables (Glow):
El formato de variables `.code-badge` se actualizó para dar un efecto de neón digital:
- Se eliminaron los colores sólidos opacos.
- Se introdujo una sombra de texto celeste neón (`text-shadow: 0 0 6px rgba(56, 189, 248, 0.4)`).
- Esto no solo mejora la estética, sino que aumenta el contraste en el modo oscuro facilitando la legibilidad.

---

## 2. Pantalla de Carga Interactiva (Cabina de Vuelo)

Mientras el motor de Pyodide se descarga e inicializa en segundo plano, en lugar de mostrar un texto simple, renderizamos la pantalla de carga animada:
- **Componente**: En `App.jsx`, si `pyodideLoaded` es falso, se intercepta la UI y se muestra el componente `.loading-container`.
- **Telemetría Simulada**: Mediante un interval (`setInterval`), el cargador altera su estado textual mostrando de manera aleatoria tareas técnicas espaciales reales como `"Estableciendo enlace de telemetría..."` o `"Sincronizando coordenadas espaciales..."`.
- **Efecto de Giro**: Se aplica una animación de rotación infinita en 360 grados sobre el círculo de neón usando `animation: spin 1s linear infinite`.

---

## 3. Transiciones Fluidas de Paneles (`key` Triggers)

Para lograr que la interfaz se sienta "viva" y responda con elegancia al cambiar de misiones o pestañas:

### Animación Nativa de Entrada:
Creamos la clase `.fade-in-slide` que realiza un deslizamiento vertical y un desvanecimiento suave de opacidad:
```css
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Reinicio de Animación en React:
Por defecto, cuando cambias de misión en React, los componentes no se desmontan, por lo que las animaciones de CSS no se vuelven a ejecutar. Para solucionar esto y obligar a que los paneles vuelvan a deslizarse suavemente cada vez que cambias de nivel, agregamos la propiedad `key={activeMissionId}` en la grilla principal:
```jsx
<main className="main-layout" key={activeMissionId}>
  {/* Las columnas hijas se deslizarán suavemente con cada cambio de misión */}
</main>
```
Al cambiar el valor de `activeMissionId`, React identifica al elemento contenedor como un nuevo nodo en el DOM virtual y ejecuta nuevamente su ciclo de montaje, disparando la animación de CSS en cada nivel.

---

## 4. Captura de Stdout/Stderr con Modo Batched (Solución a OSError Errno 29)

### Problema:
En versiones recientes de Pyodide, capturar la salida estándar (`stdout` y `stderr`) utilizando la función de callback `write` en `setStdout` puede lanzar excepciones `OSError: [Errno 29] I/O error` (equivalente a un error de posicionamiento `ESPIPE`). Esto ocurre porque Pyodide fragmenta las cadenas y espera que la función JavaScript retorne exactamente la cantidad de caracteres procesados. Si por alguna razón la devolución falla, o si se hace una recarga dinámica donde el callback anterior queda obsoleto, el intérprete de Python falla al escribir en consola.

### Solución Implementada:
Migramos las llamadas de `pyodideInstance.setStdout` y `pyodideInstance.setStderr` para utilizar el modo **`batched`** en lugar de `write`.
```javascript
pyodideInstance.setStdout({
  batched: (text) => {
    if (onStdout) onStdout(text);
  }
});
```
- **Ventaja de `batched`**: Pyodide maneja internamente el almacenamiento en búfer de las líneas y delega el texto completo ya procesado (sin el carácter de nueva línea al final `\n`) directamente al callback.
- **Sin retornos numéricos**: Ya no es necesario calcular ni retornar `text.length` para satisfacer al flujo de escritura de CPython, previniendo fallos de I/O de manera definitiva.
- **Actualización Dinámica**: Tanto en la carga inicial como en cada ejecución (`runCode`), actualizamos dinámicamente los bindings de `setStdout` y `setStderr` para evitar referencias obsoletas a callbacks en componentes desmontados.

---

## 5. Semillero de Credenciales de Prueba (admin@gmail.com)

Para facilitar la verificación del sistema de retos sin requerir un registro manual cada vez que se limpie el entorno:
- **Seed en LocalStorage**: En `AuthScreens.jsx`, la función `getStoredUsers` verifica si ya existe un usuario con nombre `"admin"`. Si no existe, inicializa automáticamente un perfil con email `admin@gmail.com` y contraseña `12345`.
- **Actualización de Seguridad**: Si el usuario ya existe pero tiene una versión de correo antigua (por ejemplo, `admin@pyquest.com`), el script actualiza de manera automática su correo a `admin@gmail.com` en `localStorage`.
- **Acceso Flexibilizado (Email o Username)**: Modificamos el inicio de sesión para que el campo de identificación busque coincidencias tanto en el campo `email` como en el campo `username` del usuario. Esto permite iniciar sesión escribiendo indistintamente `"admin"` o `"admin@gmail.com"` junto a la contraseña `"12345"`.
