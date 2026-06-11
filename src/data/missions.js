// Missions data for PyQuest — ABP Approach (9 missions, 3 per module)
// Progression: each concept builds on the previous one.
//   básico     → ids: 1, 2, 3   (variables → strings/f-strings → arithmetic)
//   intermedio → ids: 4, 5, 6   (conditionals → while → for + lists)
//   experto    → ids: 7, 8, 9   (functions → list methods → full integration)

export const missions = [

  // ========================================================
  // MODULE 1: Python para Principiantes (básico)
  // ========================================================
  {
    id: 1,
    level: "básico",
    title: "Misión 1: Configurar Sistemas de Vuelo",
    tagline: "Variables, Tipos de Datos y Salida Estándar",
    problem: "La computadora central de la nave espacial <span class=\"code-badge\">PyQuest-1</span> se ha reiniciado tras atravesar una tormenta cósmica. Para poder reportarnos con la base terrestre, debemos configurar los parámetros de vuelo iniciales. Si no definimos estas variables correctamente, el piloto automático mantendrá bloqueados los propulsores.",
    challenge: "Declara las variables <span class=\"code-badge\">nombre_nave</span>, <span class=\"code-badge\">energia</span> y <span class=\"code-badge\">motores_listos</span> con sus tipos de datos correctos. Luego imprime el mensaje de confirmación.",
    theory: `
      <h3>Fundamentos Básicos: Declaración de Variables</h3>
      <p class="theory-text">
        En Python, una <strong>variable</strong> es como una caja donde guardamos información para usarla más tarde. Para crear una variable, simplemente escribimos su nombre, colocamos el signo de asignación <span class="code-badge">=</span> y luego el valor que queremos almacenar.
      </p>

      <h3>Método 1: Declaración individual (la más común)</h3>
      <div class="theory-code">
# Cada variable en su propia línea — más legible
nombre = "Mateo"       # Texto (String) — siempre entre comillas
edad = 25              # Número entero (Integer)
temperatura = 36.5     # Número decimal (Float)
activo = True          # Booleano (Boolean) — True o False con inicial mayúscula
      </div>

      <h3>Método 2: Múltiples asignaciones en una línea</h3>
      <p class="theory-text">Python permite declarar varias variables a la vez, aunque se recomienda solo para valores muy relacionados:</p>
      <div class="theory-code">
x, y, z = 10, 20, 30         # x=10, y=20, z=30
a = b = c = 0                 # las tres valen 0
nombre, edad = "Ana", 30      # útil para pares de datos
      </div>

      <h3>La función print()</h3>
      <p class="theory-text">Para mostrar información en pantalla usamos <span class="code-badge">print()</span>. Puede recibir texto directo o variables:</p>
      <div class="theory-code">
nombre = "PyQuest-1"
energia = 100
print("Sistemas en línea")         # texto literal
print(nombre)                       # valor de la variable
print("Nave:", nombre, "E:", energia)  # múltiples valores separados por coma
      </div>

      <div class="theory-rule">
        <strong>Reglas de nomenclatura:</strong>
        <p>1. <strong>Sensibilidad:</strong> Python distingue entre mayúsculas y minúsculas. <span class="code-badge">energia</span> y <span class="code-badge">Energia</span> son variables distintas.</p>
        <p>2. <strong>Nombres válidos:</strong> Solo letras, números y guiones bajos (<span class="code-badge">_</span>). No pueden empezar con número.</p>
        <p>3. <strong>Convención:</strong> En Python se usa <span class="code-badge">snake_case</span> (palabras separadas por guión bajo). Ejemplo: <span class="code-badge">nombre_nave</span>, no <span class="code-badge">NombreNave</span>.</p>
      </div>
    `,
    objectives: [
      { id: "var_nombre", text: 'Crear la variable <span class="code-badge">nombre_nave</span> con el valor de texto "PyQuest-1"' },
      { id: "var_energia", text: 'Crear la variable <span class="code-badge">energia</span> con el valor numérico entero 100' },
      { id: "var_motores", text: 'Crear la variable <span class="code-badge">motores_listos</span> con el valor booleano True' },
      { id: "print_sistemas", text: 'Imprimir en la terminal el mensaje exacto: "Sistemas en línea"' }
    ],
    starterCode: `# Misión 1: Configurar Sistemas de Vuelo
# Declara a continuación las tres variables solicitadas:
# nombre_nave, energia y motores_listos.
# Luego, usa print() para mostrar el mensaje "Sistemas en línea".

`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { var_nombre: false, var_energia: false, var_motores: false, print_sistemas: false };
      if (!runGlobals) return { success: false, detail: results };

      try { if (runGlobals.get("nombre_nave") === "PyQuest-1") results.var_nombre = true; } catch (e) {}
      try { if (runGlobals.get("energia") === 100) results.var_energia = true; } catch (e) {}
      try { if (runGlobals.get("motores_listos") === true) results.var_motores = true; } catch (e) {}

      const hasPrint = stdoutLines.some(l =>
        l.toLowerCase().includes("sistemas en línea") || l.toLowerCase().includes("sistemas en linea")
      );
      if (hasPrint) results.print_sistemas = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 2,
    level: "básico",
    title: "Misión 2: Transmitir Mensaje a Control",
    tagline: "Concatenación de Cadenas y F-Strings",
    problem: "La estación de control terrestre ha perdido contacto con la <span class=\"code-badge\">PyQuest-1</span> durante 48 horas. Para restablecer la comunicación oficial, el sistema de transmisión exige que el mensaje sea construido de forma programática usando los datos actuales de la nave. El protocolo requiere dos formatos diferentes para distintos receptores.",
    challenge: "Usando las variables ya definidas, construye <span class=\"code-badge\">mensaje_corto</span> con concatenación (<span class=\"code-badge\">+</span>) y <span class=\"code-badge\">mensaje_formal</span> con un f-string. Luego imprime ambos.",
    theory: `
      <h3>Fundamentos: Combinar Cadenas de Texto</h3>
      <p class="theory-text">
        En la Misión 1 aprendiste a guardar texto en variables. Ahora aprenderás a <strong>combinar</strong> y <strong>formatear</strong> esas variables. Python ofrece tres caminos distintos para lograr esto — cada uno con sus ventajas.
      </p>

      <h3>Método 1: Concatenación con el operador <span class="code-badge">+</span></h3>
      <p class="theory-text">El operador <span class="code-badge">+</span> une cadenas. Si el valor no es texto, debés convertirlo con <span class="code-badge">str()</span> primero:</p>
      <div class="theory-code">
nombre = "PyQuest-1"
energia = 100
# str() convierte el número a texto antes de unirlo
mensaje = "Nave: " + nombre + " | Energía: " + str(energia) + "%"
print(mensaje)  # → Nave: PyQuest-1 | Energía: 100%
      </div>

      <h3>Método 2: F-Strings — el estándar moderno de Python</h3>
      <p class="theory-text">Las f-strings comienzan con <span class="code-badge">f</span> antes de las comillas e insertan variables directamente con <span class="code-badge">{variable}</span>. No necesitás convertir tipos:</p>
      <div class="theory-code">
nombre = "PyQuest-1"
energia = 100
motores_listos = True
# Sintaxis: f"texto {variable} más texto"
mensaje = f"TRANSMISIÓN OFICIAL — Nave: {nombre} | Energía: {energia}% | Motores: {motores_listos}"
print(mensaje)  # → TRANSMISIÓN OFICIAL — Nave: PyQuest-1 | Energía: 100% | Motores: True
      </div>

      <h3>Método 3: .format() — el método clásico</h3>
      <p class="theory-text">Antes de los f-strings, Python usaba <span class="code-badge">.format()</span>. Lo encontrarás en código legado:</p>
      <div class="theory-code">
nombre = "PyQuest-1"
energia = 100
mensaje = "Nave: {} | Energía: {}%".format(nombre, energia)
print(mensaje)  # → Nave: PyQuest-1 | Energía: 100%

# También con nombres para mayor claridad:
mensaje = "Nave: {n} | E: {e}%".format(n=nombre, e=energia)
      </div>

      <div class="theory-rule">
        <strong>¿Cuál usar?</strong>
        <p>1. <strong>F-strings</strong>: preferí siempre esta opción en código nuevo. Más legible y eficiente.</p>
        <p>2. <strong>Concatenación (+)</strong>: útil cuando construís strings en partes o dentro de un bucle. Recordá <span class="code-badge">str()</span> para valores no-texto.</p>
        <p>3. <strong>.format()</strong>: válido pero más verboso. Lo verás en proyectos con Python 2 o código antiguo.</p>
      </div>
    `,
    objectives: [
      { id: "var_nombre_nave_existe", text: 'La variable <span class="code-badge">nombre_nave</span> existe con valor "PyQuest-1" (no la modifiques del starter)' },
      { id: "concat_correcto", text: 'Crear <span class="code-badge">mensaje_corto</span> con concatenación (<span class="code-badge">+</span>), incluyendo nombre_nave y energia' },
      { id: "fstring_correcto", text: 'Crear <span class="code-badge">mensaje_formal</span> usando un f-string con las variables de la nave' },
      { id: "print_ambos", text: 'Imprimir ambos mensajes (al menos 2 líneas de salida en consola)' }
    ],
    starterCode: `# Misión 3: Transmitir Mensaje a Control
# Variables de la nave — no las modifiques
nombre_nave = "PyQuest-1"
energia = 100
motores_listos = True

# OBJETIVO 1: Construye mensaje_corto usando concatenación (+)
# Debe incluir el nombre de la nave y el nivel de energía
# Pista: los números deben convertirse con str()
mensaje_corto = 

# OBJETIVO 2: Construye mensaje_formal usando un f-string
# Debe incluir nombre_nave, energia y motores_listos
mensaje_formal = 

# OBJETIVO 3: Imprime ambos mensajes
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { var_nombre_nave_existe: false, concat_correcto: false, fstring_correcto: false, print_ambos: false };
      if (!runGlobals) return { success: false, detail: results };

      try { if (runGlobals.get("nombre_nave") === "PyQuest-1") results.var_nombre_nave_existe = true; } catch (e) {}

      try {
        const mc = runGlobals.get("mensaje_corto");
        if (typeof mc === "string" && mc.includes("PyQuest-1") && (mc.includes("100") || mc.includes("energi")))
          results.concat_correcto = true;
      } catch (e) {}

      try {
        const mf = runGlobals.get("mensaje_formal");
        if (typeof mf === "string" && mf.includes("PyQuest-1") && mf.includes("100"))
          results.fstring_correcto = true;
      } catch (e) {}

      if (stdoutLines.length >= 2) results.print_ambos = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 3,
    level: "básico",
    title: "Misión 3: Calibrar los Propulsores",
    tagline: "Operaciones Aritméticas y Expresiones Matemáticas",
    problem: "Los ingenieros de vuelo reportan que los propulsores de la <span class=\"code-badge\">PyQuest-1</span> requieren calibración urgente antes del salto hiperespacial. El sistema central exige que calculemos manualmente: el combustible restante, el tiempo estimado de viaje y el nivel de empuje como porcentaje. Sin estos tres valores correctamente calculados, el piloto automático bloqueará el encendido.",
    challenge: "Con las variables ya definidas, calculá <span class=\"code-badge\">combustible_restante</span>, <span class=\"code-badge\">tiempo_viaje</span> y <span class=\"code-badge\">nivel_empuje</span> usando las operaciones matemáticas correctas. Luego imprimí el reporte.",
    theory: `
      <h3>Fundamentos: Operaciones Aritméticas en Python</h3>
      <p class="theory-text">
        Python puede funcionar como una calculadora poderosa. Con las variables que aprendiste en las misiones anteriores, ahora podés realizar cálculos y guardar sus resultados en nuevas variables.
      </p>

      <div class="theory-code">
# Los operadores aritméticos esenciales:
suma            = 10 + 3    # 13
resta           = 10 - 3    # 7
multiplicacion  = 10 * 3    # 30
division        = 10 / 3    # 3.333... (siempre float)
division_entera = 10 // 3   # 3       (descarta decimales)
potencia        = 10 ** 2   # 100
modulo          = 10 % 3    # 1       (resto de la división)
      </div>

      <h3>Método 1: Cálculo directo</h3>
      <div class="theory-code">
combustible_total = 500
combustible_usado = 120
# Operación simple entre variables
combustible_restante = combustible_total - combustible_usado  # → 380
      </div>

      <h3>Método 2: Expresiones compuestas con paréntesis</h3>
      <p class="theory-text">Podés combinar varios operadores. Python respeta el orden matemático (PEMDAS): primero <span class="code-badge">**</span>, luego <span class="code-badge">* /</span>, luego <span class="code-badge">+ -</span>. Usá paréntesis para forzar el orden que necesitás:</p>
      <div class="theory-code">
# Sin paréntesis: primero multiplica, luego suma
resultado = 100 + 50 * 2   # → 200 (no 300)

# Con paréntesis: forzamos el orden
resultado = (100 + 50) * 2  # → 300

# Porcentaje de combustible restante:
nivel_empuje = round((combustible_restante / combustible_total) * 100)  # → 76
      </div>

      <h3>Método 3: Operadores de asignación compuesta</h3>
      <p class="theory-text">Python tiene una forma corta de operar sobre la misma variable:</p>
      <div class="theory-code">
energia = 100
energia -= 15   # equivale a: energia = energia - 15  → 85
energia += 10   # equivale a: energia = energia + 10  → 95
energia *= 2    # equivale a: energia = energia * 2   → 190
      </div>

      <div class="theory-rule">
        <strong>División: <span class="code-badge">/</span> vs <span class="code-badge">//</span></strong>
        <p>1. <span class="code-badge">/</span>: siempre devuelve float. <span class="code-badge">10 / 2 → 5.0</span></p>
        <p>2. <span class="code-badge">//</span>: división entera, descarta decimales. <span class="code-badge">10 // 3 → 3</span></p>
        <p>3. <span class="code-badge">round(x)</span>: redondea al entero más cercano. <span class="code-badge">round(3.7) → 4</span></p>
      </div>
    `,
    objectives: [
      { id: "combustible_correcto", text: 'Calcular <span class="code-badge">combustible_restante</span> = 500 - 120 → resultado esperado: 380' },
      { id: "tiempo_correcto", text: 'Calcular <span class="code-badge">tiempo_viaje</span> = 1500 / 250 → resultado esperado: 6.0' },
      { id: "empuje_correcto", text: 'Calcular <span class="code-badge">nivel_empuje</span> = round((380 / 500) * 100) → resultado esperado: 76' },
      { id: "print_reporte", text: 'Imprimir el reporte de calibración con al menos una línea de salida' }
    ],
    starterCode: `# Misión 3: Calibrar los Propulsores
# Datos del sistema — no los modifiques
combustible_total = 500   # unidades de combustible cargadas
combustible_usado = 120   # unidades consumidas al salir de órbita
distancia = 1500          # km hasta el destino
velocidad = 250           # km/hora de crucero

# OBJETIVO 1: Calcula el combustible que queda (combustible_total - combustible_usado)
combustible_restante = 

# OBJETIVO 2: Calcula el tiempo de viaje (distancia / velocidad)
tiempo_viaje = 

# OBJETIVO 3: Calcula el nivel de empuje como porcentaje
# Fórmula: round((combustible_restante / combustible_total) * 100)
nivel_empuje = 

# OBJETIVO 4: Usa print() para mostrar el reporte de calibración en la consola
# Debe mostrar los resultados calculados anteriormente.
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { combustible_correcto: false, tiempo_correcto: false, empuje_correcto: false, print_reporte: false };
      if (!runGlobals) return { success: false, detail: results };

      try { if (runGlobals.get("combustible_restante") === 380) results.combustible_correcto = true; } catch (e) {}
      try { const tv = runGlobals.get("tiempo_viaje"); if (tv === 6.0 || tv === 6) results.tiempo_correcto = true; } catch (e) {}
      try { if (runGlobals.get("nivel_empuje") === 76) results.empuje_correcto = true; } catch (e) {}
      if (stdoutLines.length >= 1) results.print_reporte = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // ========================================================
  // MODULE 2: Python Intermedio (intermedio)
  // ========================================================
  {
    id: 4,
    level: "intermedio",
    title: "Misión 4: Evasión Inteligente de Asteroides",
    tagline: "Estructuras Condicionales (if, elif, else)",
    problem: "¡Alerta! El radar de aproximación ha detectado un asteroide gigante. Para evitar una colisión catastrófica, debemos programar el piloto automático para que tome decisiones basadas en la distancia del obstáculo. La variable <span class=\"code-badge\">distancia_asteroide</span> leerá la medición del sensor de proximidad en metros.",
    challenge: "Usa condicionales para asignar el texto adecuado a la variable <span class=\"code-badge\">maniobra</span> según la distancia indicada por el radar.",
    theory: `
      <h3>Fundamentos: Estructuras Condicionales</h3>
      <p class="theory-text">
        Las condicionales permiten que tu programa tome decisiones. En Python usamos <span class="code-badge">if</span> (si se cumple), <span class="code-badge">elif</span> (si no, pero se cumple otra cosa) y <span class="code-badge">else</span> (en cualquier otro caso).
      </p>

      <div class="theory-code">
# Estructura base
if temperatura > 38:
    print("Alerta: Fiebre alta")
elif temperatura > 37:
    print("Alerta: Fiebre leve")
else:
    print("Estado: Saludable")
      </div>

      <div class="theory-rule">
        <strong>Dos reglas de oro:</strong>
        <p>1. Los <strong>dos puntos (:)</strong> al final de cada <span class="code-badge">if</span>, <span class="code-badge">elif</span> y <span class="code-badge">else</span> son obligatorios.</p>
        <p>2. La <strong>indentación (4 espacios)</strong> define qué código pertenece a cada bloque — Python no usa llaves {}.</p>
      </div>

      <h3>Operadores de comparación disponibles</h3>
      <div class="theory-code">
x &lt; 50    # menor que
x &gt; 50    # mayor que
x &lt;= 50   # menor o igual
x &gt;= 50   # mayor o igual
x == 50   # igual a (doble igual)
x != 50   # distinto de
      </div>

      <h3>3 formas de verificar un intervalo (distancia entre 50 y 100)</h3>
      <p class="theory-text">Este es uno de los casos más comunes y tiene tres caminos válidos en Python. Conocerlos te hace más flexible como programador:</p>

      <h3>Forma 1: Comparación encadenada — la más Pythónica</h3>
      <div class="theory-code">
# Python permite encadenar comparaciones de forma natural:
if 50 &lt;= distancia_asteroide &lt;= 100:
    maniobra = "REDUCIR_VELOCIDAD"
# Esto es exclusivo de Python — en otros lenguajes no existe.
      </div>

      <h3>Forma 2: Operador <span class="code-badge">and</span> — la más universal</h3>
      <div class="theory-code">
# Dos condiciones unidas con 'and' — funciona en casi todos los lenguajes:
if distancia_asteroide &gt;= 50 and distancia_asteroide &lt;= 100:
    maniobra = "REDUCIR_VELOCIDAD"
# 'and' es True solo si AMBAS condiciones son True
      </div>

      <h3>Forma 3: <span class="code-badge">in range()</span> — solo para enteros</h3>
      <div class="theory-code">
# range(50, 101) genera los enteros del 50 al 100 inclusive
if distancia_asteroide in range(50, 101):
    maniobra = "REDUCIR_VELOCIDAD"
# Útil y legible, pero solo funciona con números enteros (no floats)
      </div>

      <div class="theory-rule">
        <strong>¿Cuál usar?</strong>
        <p>1. <strong>Comparación encadenada</strong>: preferí esta en Python, es la más limpia y expresiva.</p>
        <p>2. <strong>and</strong>: úsala cuando la lógica es compleja o necesitás portabilidad con otros lenguajes.</p>
        <p>3. <strong>range()</strong>: útil cuando trabajás con listas de valores discretos o rangos de enteros explícitos.</p>
      </div>
    `,
    objectives: [
      { id: "if_cerca", text: 'Si la distancia es menor a 50 metros, maniobra debe ser "GIRAR_IZQUIERDA"' },
      { id: "elif_medio", text: 'Si está entre 50 y 100 metros (inclusive), maniobra debe ser "REDUCIR_VELOCIDAD"' },
      { id: "else_lejos", text: 'Si es mayor a 100 metros, maniobra debe ser "MANTENER_CURSO"' }
    ],
    starterCode: `# Misión 2: Evasión Inteligente de Asteroides
# La variable 'distancia_asteroide' representa el reporte del sensor.
# (No borres ni modifiques la línea de abajo, el validador la cambiará para probar tu lógica)
distancia_asteroide = 45 

# Escribe tu lógica condicional (if, elif, else) para 
# definir la variable 'maniobra' con el texto correspondiente:

`,
    validate: async (pyodide, stdoutLines, studentCode) => {
      const results = { if_cerca: false, elif_medio: false, else_lejos: false };

      const testValue = async (distancia) => {
        const testGlobals = pyodide.globals.get("dict")();
        testGlobals.set("distancia_asteroide", distancia);
        const cleanedCode = studentCode.replace(/distancia_asteroide\s*=\s*\d+/g, "# distancia_asteroide inyectada");
        await pyodide.runPythonAsync(cleanedCode, { globals: testGlobals });
        const maniobra = testGlobals.get("maniobra");
        testGlobals.destroy();
        return maniobra;
      };

      try { if (await testValue(30) === "GIRAR_IZQUIERDA") results.if_cerca = true; } catch (e) { console.error("Test 1:", e); }
      try { if (await testValue(75) === "REDUCIR_VELOCIDAD") results.elif_medio = true; } catch (e) { console.error("Test 2:", e); }
      try { if (await testValue(120) === "MANTENER_CURSO") results.else_lejos = true; } catch (e) { console.error("Test 3:", e); }

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 5,
    level: "intermedio",
    title: "Misión 5: Monitoreo de Energía en Tiempo Real",
    tagline: "Bucle while y Acumuladores",
    problem: "El sistema de soporte vital de la <span class=\"code-badge\">PyQuest-1</span> está consumiendo energía a un ritmo alarmante. El panel de control necesita un programa que monitoree automáticamente el nivel de energía turno a turno y muestre cuánta queda después de cada ciclo de consumo. El sistema debe detenerse automáticamente cuando ya no haya suficiente energía para un ciclo más.",
    challenge: "Crea un bucle <span class=\"code-badge\">while</span> que simule el consumo de energía turno a turno. Cada ciclo descuenta 15 unidades y registra el número de turno. El bucle debe parar cuando la energía sea menor a 15.",
    theory: `
      <h3>Fundamentos: El Bucle <span class="code-badge">while</span></h3>
      <p class="theory-text">
        Un bucle <span class="code-badge">while</span> repite un bloque de código <strong>mientras una condición sea verdadera</strong>. Es ideal cuando no sabés de antemano cuántas veces repetir algo — la cantidad de iteraciones depende de un estado dinámico.
      </p>

      <div class="theory-code">
contador = 0
while contador &lt; 5:
    print("Vuelta número:", contador)
    contador = contador + 1  # CRÍTICO: actualizar la variable de control
# Si no actualizás contador, el bucle nunca termina ← bucle infinito
      </div>

      <div class="theory-rule">
        <strong>⚠️ Peligro: Bucle infinito</strong>
        <p>Si olvidás actualizar la variable de control, el bucle <strong>nunca terminará</strong>. Siempre asegurate de que algo dentro del bucle haga que la condición eventualmente sea <span class="code-badge">False</span>.</p>
      </div>

      <h3>Método 1: Descuento directo con acumulador de turno</h3>
      <div class="theory-code">
energia = 100
turno = 1
consumo = 15

while energia &gt;= consumo:
    energia = energia - consumo    # descuenta el consumo
    print(f"Turno {turno}: Energía restante → {energia}")
    turno = turno + 1              # avanza el contador
      </div>

      <h3>Método 2: Operadores de asignación compuesta</h3>
      <p class="theory-text">Python tiene una forma corta y elegante de escribir <span class="code-badge">x = x - 15</span>:</p>
      <div class="theory-code">
energia = 100
turno = 1
consumo = 15

while energia &gt;= consumo:
    energia -= consumo   # equivale a: energia = energia - consumo
    turno += 1           # equivale a: turno = turno + 1
    print(f"Turno {turno - 1}: Energía → {energia}")
      </div>

      <h3>Método 3: while True + break (control explícito)</h3>
      <p class="theory-text">A veces es más claro usar <span class="code-badge">break</span> para salir cuando se cumple la condición de parada:</p>
      <div class="theory-code">
energia = 100
turno = 1
consumo = 15

while True:              # bucle "infinito" controlado
    if energia &lt; consumo:
        break            # salimos cuando no alcanza
    energia -= consumo
    print(f"Turno {turno}: Energía → {energia}")
    turno += 1
      </div>
    `,
    objectives: [
      { id: "usa_while", text: 'Usar un bucle <span class="code-badge">while</span> con la condición correcta de parada' },
      { id: "descuenta_energia", text: 'Descontar 15 unidades de energía en cada iteración del bucle' },
      { id: "imprime_turnos", text: 'Imprimir el estado de la energía en cada turno (al menos 6 líneas de salida)' },
      { id: "energia_final_correcta", text: 'La variable <span class="code-badge">energia</span> debe valer 10 al terminar el bucle (100 - 15×6 = 10)' }
    ],
    starterCode: `# Misión 5: Monitoreo de Energía en Tiempo Real
# Valores iniciales del sistema — no los modifiques
energia = 100
consumo_por_turno = 15
turno = 1

# Escribe un bucle while que:
# 1. Se ejecute mientras haya energía suficiente (energia >= consumo_por_turno)
# 2. En cada iteración: descuente el consumo de la energía, imprima el estado y avance el turno
#
# Al finalizar el bucle, usa print() para mostrar el mensaje final que reporte:
# "Sistema de soporte vital apagado. Turnos activos: [turnos] | Energía residual: [energia]"
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { usa_while: false, descuenta_energia: false, imprime_turnos: false, energia_final_correcta: false };

      if (studentCode.includes("while")) results.usa_while = true;
      if (!runGlobals) return { success: false, detail: results };

      try {
        const energiaFinal = runGlobals.get("energia");
        if (energiaFinal === 10) {
          results.energia_final_correcta = true;
          results.descuenta_energia = true;
        }
      } catch (e) {}

      if (stdoutLines.length >= 6) results.imprime_turnos = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 6,
    level: "intermedio",
    title: "Misión 6: Escanear Sectores Galácticos",
    tagline: "Bucle for y Listas",
    problem: "El radar de largo alcance de la <span class=\"code-badge\">PyQuest-1</span> ha detectado múltiples sectores estelares en la ruta de navegación. El sistema de exploración necesita que programes un escáner automático: debe recorrer la lista de sectores detectados, imprimir el estado de cada uno y contar cuántos están marcados como <span class=\"code-badge\">\"peligroso\"</span> para emitir una alerta si es necesario.",
    challenge: "Crea una lista de sectores, usa un bucle <span class=\"code-badge\">for</span> para escanear cada uno, contá los peligrosos y emití la alerta final.",
    theory: `
      <h3>Fundamentos: Listas y el Bucle <span class="code-badge">for</span></h3>

      <h3>¿Qué es una lista?</h3>
      <p class="theory-text">
        Una lista almacena <strong>múltiples valores</strong> en orden. Se escribe entre corchetes <span class="code-badge">[]</span> separando cada elemento con coma.
      </p>
      <div class="theory-code">
sectores = ["Alpha-1", "Beta-7", "Gamma-3"]  # lista de strings
numeros  = [10, 25, 5, 88]                   # lista de integers
mixta    = ["nave", 100, True]               # tipos mixtos (válido pero no recomendado)

# Acceder por índice (comienza en 0):
print(sectores[0])   # → Alpha-1
print(sectores[-1])  # → Gamma-3 (índice negativo: desde el final)
      </div>

      <h3>El bucle <span class="code-badge">for</span></h3>
      <p class="theory-text">Recorre cada elemento automáticamente. Usalo cuando sabés qué estás iterando:</p>
      <div class="theory-code">
sectores = ["Alpha-1", "Beta-7", "Gamma-3"]
for sector in sectores:
    print(f"Escaneando sector: {sector}")
# → Escaneando sector: Alpha-1
# → Escaneando sector: Beta-7
# → Escaneando sector: Gamma-3
      </div>

      <h3>Método 1: for + acumulador (el más común)</h3>
      <div class="theory-code">
estados = ["libre", "peligroso", "libre", "peligroso", "libre"]
peligrosos = 0
for estado in estados:
    if estado == "peligroso":
        peligrosos += 1
print(f"Sectores peligrosos: {peligrosos}")  # → 2
      </div>

      <h3>Método 2: for con enumerate() — para tener índice y valor</h3>
      <div class="theory-code">
sectores = ["Alpha-1", "Beta-7", "Gamma-3"]
for i, sector in enumerate(sectores):
    print(f"Sector #{i + 1}: {sector}")
# → Sector #1: Alpha-1
# → Sector #2: Beta-7  
# → Sector #3: Gamma-3
      </div>

      <h3>Método 3: list.count() — contar sin bucle</h3>
      <div class="theory-code">
estados = ["libre", "peligroso", "libre", "peligroso"]
# .count() cuenta cuántas veces aparece un valor
peligrosos = estados.count("peligroso")  # → 2
# Funciona cuando solo necesitás el conteo, sin hacer nada en cada iteración
      </div>

      <div class="theory-rule">
        <strong>while vs for — ¿cuándo usar cada uno?</strong>
        <p>1. <span class="code-badge">while</span>: cuando no sabés cuántas veces iterar (depende de una condición dinámica). Ejemplo: "mientras haya combustible".</p>
        <p>2. <span class="code-badge">for</span>: cuando tenés una colección definida y querés recorrerla entera. Ejemplo: "para cada sector en la lista".</p>
      </div>
    `,
    objectives: [
      { id: "lista_sectores", text: 'Crear la lista <span class="code-badge">sectores</span> con al menos 5 elementos, incluyendo mínimo 2 con el valor "peligroso"' },
      { id: "usa_for", text: 'Usar un bucle <span class="code-badge">for</span> para recorrer la lista completa' },
      { id: "cuenta_peligrosos", text: 'La variable <span class="code-badge">sectores_peligrosos</span> debe contener el número correcto de sectores peligrosos (≥ 2)' },
      { id: "alerta_emitida", text: 'Imprimir el reporte final con el conteo de sectores peligrosos (al menos 2 líneas)' }
    ],
    starterCode: `# Misión 6: Escanear Sectores Galácticos
# OBJETIVO 1: Define la lista de sectores detectados
# Incluí al menos 5 sectores. Cada uno debe ser "libre" o "peligroso"
sectores = []  # completá esta lista

# OBJETIVO 2: Inicializá el contador
sectores_peligrosos = 0

# OBJETIVO 3: Usa un bucle for para escanear cada sector
# Dentro del bucle: imprimí el estado del sector y contá los peligrosos


# OBJETIVO 4: Emití el reporte final en la consola usando print().
# Debe mostrar la cantidad de sectores peligrosos y una alerta si hay sectores peligrosos.
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { lista_sectores: false, usa_for: false, cuenta_peligrosos: false, alerta_emitida: false };

      if (studentCode.includes("for")) results.usa_for = true;
      if (!runGlobals) return { success: false, detail: results };

      try {
        const sectores = runGlobals.get("sectores");
        const list = sectores.toJs ? sectores.toJs() : [];
        if (list.length >= 5 && list.filter(s => s === "peligroso").length >= 2)
          results.lista_sectores = true;
      } catch (e) {}

      try {
        const sp = runGlobals.get("sectores_peligrosos");
        if (typeof sp === "number" && sp >= 2) results.cuenta_peligrosos = true;
      } catch (e) {}

      if (stdoutLines.length >= 2) results.alerta_emitida = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // ========================================================
  // MODULE 3: Python Experto (experto)
  // ========================================================
  {
    id: 7,
    level: "experto",
    title: "Misión 7: Diseñar el Protocolo de Maniobra",
    tagline: "Funciones: def, parámetros y return",
    problem: "El sistema de navegación de la <span class=\"code-badge\">PyQuest-1</span> necesita ser modularizado. Hasta ahora la lógica de evasión funciona, pero es código suelto que solo corre una vez. Los ingenieros exigen que la decisión de maniobra se encapsule en una <strong>función reutilizable</strong> que pueda ser invocada múltiples veces con distintos valores sin repetir el código.",
    challenge: "Crea la función <span class=\"code-badge\">calcular_maniobra(distancia)</span> que reciba la distancia al obstáculo y retorne el string con la maniobra correcta. Luego prueba la función con 3 distancias distintas.",
    theory: `
      <h3>Fundamentos: Funciones en Python</h3>
      <p class="theory-text">
        Una función es un bloque de código con un <strong>nombre</strong> que podés invocar cuantas veces quieras. Es el pilar de la reutilización. En lugar de repetir la misma lógica 10 veces, la escribís una sola vez dentro de una función y la llamás 10 veces.
      </p>

      <div class="theory-code">
def nombre_funcion(parametro1, parametro2):
    resultado = parametro1 + parametro2
    return resultado      # devuelve el valor al que la llamó

# Invocar la función:
valor = nombre_funcion(10, 5)
print(valor)  # → 15
      </div>

      <h3>Método 1: Función con return (productora de valores)</h3>
      <p class="theory-text">Usá <span class="code-badge">return</span> cuando la función debe producir un valor que el resto del programa va a usar:</p>
      <div class="theory-code">
def calcular_maniobra(distancia):
    if distancia &lt; 50:
        return "GIRAR_IZQUIERDA"
    elif distancia &lt;= 100:
        return "REDUCIR_VELOCIDAD"
    else:
        return "MANTENER_CURSO"

# Usar el valor retornado:
accion = calcular_maniobra(30)
print(f"Maniobra: {accion}")  # → Maniobra: GIRAR_IZQUIERDA
      </div>

      <h3>Método 2: Variable interna + return único</h3>
      <p class="theory-text">Alternativa: asignar a una variable y retornar al final. Útil cuando la lógica es compleja:</p>
      <div class="theory-code">
def calcular_maniobra(distancia):
    if distancia &lt; 50:
        maniobra = "GIRAR_IZQUIERDA"
    elif distancia &lt;= 100:
        maniobra = "REDUCIR_VELOCIDAD"
    else:
        maniobra = "MANTENER_CURSO"
    return maniobra   # un solo return al final
      </div>

      <h3>Método 3: Función sin return (procedimiento)</h3>
      <p class="theory-text">Si la función solo hace algo (imprime, modifica, etc.) sin producir un valor, podés omitir <span class="code-badge">return</span>:</p>
      <div class="theory-code">
def mostrar_estado(nombre, energia):
    estado = "CRÍTICO" if energia &lt; 20 else "ESTABLE"
    print(f"[{nombre}] Estado: {estado} | Energía: {energia}%")

mostrar_estado("PyQuest-1", 80)  # → [PyQuest-1] Estado: ESTABLE | Energía: 80%
# No retorna nada — solo imprime (valor de retorno implícito: None)
      </div>

      <div class="theory-rule">
        <strong>Principio DRY (Don't Repeat Yourself)</strong>
        <p>Si escribís el mismo bloque de código más de una vez, es señal de que necesitás una función. Las funciones hacen que el código sea más legible, más fácil de depurar y más fácil de cambiar (modificás un solo lugar, no 10).</p>
      </div>
    `,
    objectives: [
      { id: "funcion_definida", text: 'Definir la función <span class="code-badge">calcular_maniobra(distancia)</span> con la lógica if/elif/else correcta' },
      { id: "retorna_string", text: 'La función debe usar <span class="code-badge">return</span> para devolver el string de la maniobra' },
      { id: "test_cerca", text: 'Llamar la función con distancia < 50 y obtener "GIRAR_IZQUIERDA"' },
      { id: "test_medio", text: 'Llamar la función con distancia entre 50-100 y obtener "REDUCIR_VELOCIDAD"' },
      { id: "test_lejos", text: 'Llamar la función con distancia > 100 y obtener "MANTENER_CURSO"' }
    ],
    starterCode: `# Misión 7: Diseñar el Protocolo de Maniobra
# Recordá la Misión 4: tenías la lógica if/elif/else directa.
# Ahora vas a encapsularla dentro de una función reutilizable.

# OBJETIVOS 1 y 2: Define la función calcular_maniobra
# Debe recibir 'distancia' como parámetro y RETORNAR la maniobra correcta:
# - Menor a 50 -> "GIRAR_IZQUIERDA"
# - Entre 50 y 100 inclusive -> "REDUCIR_VELOCIDAD"
# - Mayor a 100 -> "MANTENER_CURSO"
def calcular_maniobra(distancia):
    pass  # reemplazá este 'pass' con tu código

# OBJETIVOS 3, 4 y 5: Probá la función con 3 casos distintos (distancias: 30, 75 y 150)
# Llamá a calcular_maniobra con cada distancia e imprimí sus resultados usando print():
`,
    validate: async (pyodide, stdoutLines, studentCode) => {
      const results = { funcion_definida: false, retorna_string: false, test_cerca: false, test_medio: false, test_lejos: false };

      if (!studentCode.includes("def calcular_maniobra") || !studentCode.includes("return"))
        return { success: false, detail: results };
      results.funcion_definida = true;

      const testValue = async (distancia) => {
        const g = pyodide.globals.get("dict")();
        await pyodide.runPythonAsync(studentCode, { globals: g });
        await pyodide.runPythonAsync(`_result = calcular_maniobra(${distancia})`, { globals: g });
        const result = g.get("_result");
        g.destroy();
        return result;
      };

      try { const r = await testValue(30); if (r === "GIRAR_IZQUIERDA") { results.test_cerca = true; results.retorna_string = true; } } catch (e) {}
      try { const r = await testValue(75); if (r === "REDUCIR_VELOCIDAD") results.test_medio = true; } catch (e) {}
      try { const r = await testValue(150); if (r === "MANTENER_CURSO") results.test_lejos = true; } catch (e) {}

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 8,
    level: "experto",
    title: "Misión 8: Gestionar la Tripulación Espacial",
    tagline: "Métodos de lista: append, remove, len y más",
    problem: "La <span class=\"code-badge\">PyQuest-1</span> recibió una orden de evacuación parcial: 2 miembros deben abandonar la nave en cápsulas de rescate, y 3 nuevos especialistas subirán a bordo en la Estación Orbital Delta. El sistema de gestión de tripulación requiere que la lista sea actualizada <strong>dinámicamente mediante métodos</strong>, no reasignando la variable completa.",
    challenge: "Usando <span class=\"code-badge\">.append()</span>, <span class=\"code-badge\">.remove()</span> y <span class=\"code-badge\">len()</span>, actualizá la tripulación y generá el reporte de intercambio.",
    theory: `
      <h3>Fundamentos: Métodos de Lista</h3>
      <p class="theory-text">
        En la Misión 6 aprendiste a crear listas y recorrerlas con <span class="code-badge">for</span>. Ahora las vas a <strong>modificar dinámicamente</strong>. Los métodos de lista son funciones incorporadas que operan sobre la lista directamente.
      </p>

      <h3>Los métodos esenciales</h3>
      <div class="theory-code">
tripulacion = ["Rodriguez", "Chen", "Patel"]

# .append(elemento) → agrega al final
tripulacion.append("Garcia")
print(tripulacion)  # → ["Rodriguez", "Chen", "Patel", "Garcia"]

# .remove(elemento) → elimina la primera ocurrencia
tripulacion.remove("Chen")
print(tripulacion)  # → ["Rodriguez", "Patel", "Garcia"]

# len(lista) → cantidad de elementos
print(len(tripulacion))  # → 3

# .sort() → ordena la lista (modifica la original)
tripulacion.sort()
print(tripulacion)  # → ["Garcia", "Patel", "Rodriguez"]
      </div>

      <h3>Método 1: append() + remove() individuales</h3>
      <div class="theory-code">
tripulacion = ["Rodriguez", "Chen", "Patel", "Nakamura"]

# Evacuación:
tripulacion.remove("Rodriguez")
tripulacion.remove("Chen")

# Embarque:
tripulacion.append("Kim")
tripulacion.append("Okonkwo")
tripulacion.append("Alvarez")
      </div>

      <h3>Método 2: append() dentro de un bucle for</h3>
      <div class="theory-code">
nuevos_miembros = ["Kim", "Okonkwo", "Alvarez"]
for miembro in nuevos_miembros:
    tripulacion.append(miembro)
# Equivalente al método 1, pero más escalable cuando hay muchos elementos
      </div>

      <h3>Método 3: Verificar antes de remover (safe remove)</h3>
      <p class="theory-text">Si intentás remover un elemento que no existe, Python lanza un <span class="code-badge">ValueError</span>. La forma segura:</p>
      <div class="theory-code">
# Siempre verificá con 'in' antes de remover:
if "Chen" in tripulacion:
    tripulacion.remove("Chen")
    print("Chen evacuado")
else:
    print("Chen no estaba en la tripulacion")
      </div>

      <div class="theory-rule">
        <strong>Lista de métodos útiles:</strong>
        <p><span class="code-badge">.append(x)</span>: agrega x al final.</p>
        <p><span class="code-badge">.remove(x)</span>: elimina la primera aparición de x.</p>
        <p><span class="code-badge">.pop(i)</span>: elimina y retorna el elemento en índice i (o el último si no se da índice).</p>
        <p><span class="code-badge">.insert(i, x)</span>: inserta x en la posición i.</p>
        <p><span class="code-badge">.index(x)</span>: retorna la posición de x.</p>
        <p><span class="code-badge">len(lista)</span>: cantidad de elementos (función, no método).</p>
      </div>
    `,
    objectives: [
      { id: "remove_evacuados", text: 'Remover a "Rodriguez" y "Chen" de la tripulación usando <span class="code-badge">.remove()</span>' },
      { id: "append_nuevos", text: 'Agregar a "Kim", "Okonkwo" y "Alvarez" con <span class="code-badge">.append()</span>' },
      { id: "len_correcto", text: 'La variable <span class="code-badge">total_tripulacion</span> debe contener <span class="code-badge">len(tripulacion)</span> → resultado: 5' },
      { id: "reporte_impreso", text: 'Imprimir el reporte final con la tripulación actualizada (al menos 2 líneas de salida)' }
    ],
    starterCode: `# Misión 8: Gestionar la Tripulación Espacial
# Tripulación inicial — usá MÉTODOS, no reasignes la variable
tripulacion = ["Rodriguez", "Chen", "Patel", "Nakamura"]

# OBJETIVO 1: Evacuación — remové a "Rodriguez" y "Chen" con .remove()


# OBJETIVO 2: Embarque — agregá a "Kim", "Okonkwo" y "Alvarez" con .append()


# OBJETIVO 3: Calculá el total actual con len() y guardalo en la variable total_tripulacion
total_tripulacion = 

# OBJETIVO 4: Imprimí el reporte de intercambio en la consola usando print().
# Debe mostrar la tripulación actualizada y la cantidad total de miembros.
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { remove_evacuados: false, append_nuevos: false, len_correcto: false, reporte_impreso: false };
      if (!runGlobals) return { success: false, detail: results };

      try {
        const trip = runGlobals.get("tripulacion");
        const list = trip.toJs ? trip.toJs() : [];
        if (!list.includes("Rodriguez") && !list.includes("Chen")) results.remove_evacuados = true;
        if (list.includes("Kim") && list.includes("Okonkwo") && list.includes("Alvarez")) results.append_nuevos = true;
      } catch (e) {}

      try { if (runGlobals.get("total_tripulacion") === 5) results.len_correcto = true; } catch (e) {}
      if (stdoutLines.length >= 2) results.reporte_impreso = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  },

  // --------------------------------------------------------
  {
    id: 9,
    level: "experto",
    title: "Misión 9: Sistema de Defensa Autónomo",
    tagline: "Integración: funciones + listas + condicionales + diccionarios",
    problem: "La <span class=\"code-badge\">PyQuest-1</span> está ingresando a la zona de asteroides de alta densidad. El comandante exige activar el Sistema de Defensa Autónomo (SDA): un programa capaz de analizar automáticamente una lista de amenazas detectadas, calcular la prioridad de cada una y seleccionar la maniobra de evasión óptima. Este es el sistema más crítico de la nave.",
    challenge: "Creá la función <span class=\"code-badge\">analizar_amenaza(nombre, distancia, velocidad)</span> que retorne un diccionario con la maniobra y el nivel de prioridad. Luego aplicala sobre la lista de amenazas y generá el reporte del SDA.",
    theory: `
      <h3>Integración: Combinando todo lo aprendido</h3>
      <p class="theory-text">
        Esta misión combina todos los conceptos del currículo. Introduce una estructura de datos nueva: el <strong>diccionario</strong>, que agrupa datos relacionados bajo claves descriptivas.
      </p>

      <h3>Diccionarios: estructura clave-valor</h3>
      <div class="theory-code">
# Crear un diccionario
amenaza = {
    "nombre": "AST-001",
    "distancia": 45,
    "prioridad": "ALTA"
}

# Acceder por clave:
print(amenaza["nombre"])      # → AST-001
print(amenaza["prioridad"])   # → ALTA

# Agregar o modificar:
amenaza["maniobra"] = "GIRAR_IZQUIERDA"
      </div>

      <h3>Método 1: Función que retorna un diccionario</h3>
      <div class="theory-code">
def analizar_amenaza(nombre, distancia, velocidad):
    if distancia &lt; 50:
        prioridad = "CRITICA"
        maniobra = "GIRAR_IZQUIERDA"
    elif distancia &lt;= 100:
        prioridad = "MEDIA"
        maniobra = "REDUCIR_VELOCIDAD"
    else:
        prioridad = "BAJA"
        maniobra = "MANTENER_CURSO"

    return {
        "nombre": nombre,
        "distancia": distancia,
        "prioridad": prioridad,
        "maniobra": maniobra
    }

resultado = analizar_amenaza("AST-001", 30, 120)
print(resultado["maniobra"])  # → GIRAR_IZQUIERDA
      </div>

      <h3>Método 2: Iterar lista de diccionarios + acumulador</h3>
      <div class="theory-code">
amenazas_detectadas = [
    {"nombre": "AST-001", "distancia": 35, "velocidad": 120},
    {"nombre": "AST-002", "distancia": 80, "velocidad": 45},
]
reportes = []
criticas = 0

for amenaza in amenazas_detectadas:
    # Llamamos nuestra función con los datos de cada diccionario
    reporte = analizar_amenaza(amenaza["nombre"], amenaza["distancia"], amenaza["velocidad"])
    reportes.append(reporte)
    if reporte["prioridad"] == "CRITICA":
        criticas += 1
      </div>

      <h3>Método 3: Acceso y formato del reporte</h3>
      <div class="theory-code">
for reporte in reportes:
    print(f'{reporte["nombre"]} | Dist: {reporte["distancia"]}m | {reporte["prioridad"]} | {reporte["maniobra"]}')
      </div>
    `,
    objectives: [
      { id: "funcion_analizar", text: 'Definir <span class="code-badge">analizar_amenaza(nombre, distancia, velocidad)</span> que retorne un diccionario' },
      { id: "prioridad_critica", text: 'La función asigna prioridad "CRITICA" cuando distancia < 50' },
      { id: "procesa_lista", text: 'Usar un bucle <span class="code-badge">for</span> para procesar todas las amenazas de la lista' },
      { id: "cuenta_criticas", text: 'La variable <span class="code-badge">amenazas_criticas</span> vale 2 (AST-001 a 35m y AST-003 a 15m)' },
      { id: "reporte_completo", text: 'Imprimir el reporte del SDA con al menos 3 líneas de salida' }
    ],
    starterCode: `# Misión 9: Sistema de Defensa Autónomo
# Lista de amenazas detectadas — no la modifiques
amenazas_detectadas = [
    {"nombre": "AST-001", "distancia": 35, "velocidad": 120},
    {"nombre": "AST-002", "distancia": 80, "velocidad": 45},
    {"nombre": "AST-003", "distancia": 15, "velocidad": 200},
    {"nombre": "AST-004", "distancia": 110, "velocidad": 30},
]

# OBJETIVO 1: Define la función analizar_amenaza
# Retorna un diccionario con: nombre, distancia, prioridad y maniobra
# Lógica: distancia < 50 → "CRITICA" + "GIRAR_IZQUIERDA"
#         distancia <= 100 → "MEDIA" + "REDUCIR_VELOCIDAD"
#         distancia > 100 → "BAJA" + "MANTENER_CURSO"
def analizar_amenaza(nombre, distancia, velocidad):
    pass  # reemplazá esto

# OBJETIVOS 2 y 3: Procesá la lista con un bucle for
reportes = []
amenazas_criticas = 0

for amenaza in amenazas_detectadas:
    # Llamá a analizar_amenaza y guardá el resultado en reportes
    # Si prioridad == "CRITICA", incrementá amenazas_criticas
    pass  # reemplazá esto

# OBJETIVOS 4 y 5: Imprimí el reporte del SDA en la consola usando print()
# Recorré la lista 'reportes' e imprimí el detalle de cada amenaza (nombre, distancia, prioridad, maniobra).
# Al final, imprimí un resumen indicando el total de amenazas y cuántas de ellas son críticas.
`,
    validate: async (pyodide, stdoutLines, studentCode, runGlobals) => {
      const results = { funcion_analizar: false, prioridad_critica: false, procesa_lista: false, cuenta_criticas: false, reporte_completo: false };

      if (!studentCode.includes("def analizar_amenaza")) return { success: false, detail: results };
      if (!studentCode.includes("for")) return { success: false, detail: results };
      results.funcion_analizar = true;
      results.procesa_lista = true;

      if (!runGlobals) return { success: false, detail: results };

      try {
        const g = pyodide.globals.get("dict")();
        await pyodide.runPythonAsync(studentCode, { globals: g });
        await pyodide.runPythonAsync(`_r = analizar_amenaza("TEST", 35, 100)`, { globals: g });
        const r = g.get("_r");
        const rMap = r.toJs ? r.toJs() : null;
        if (rMap instanceof Map && rMap.get("prioridad") === "CRITICA") results.prioridad_critica = true;
        g.destroy();
      } catch (e) { console.error("M9 fn test:", e); }

      try { if (runGlobals.get("amenazas_criticas") === 2) results.cuenta_criticas = true; } catch (e) {}
      if (stdoutLines.length >= 3) results.reporte_completo = true;

      return { success: Object.values(results).every(v => v), detail: results };
    }
  }
];
