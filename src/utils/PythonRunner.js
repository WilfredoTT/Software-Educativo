// Wrapper utility for Pyodide (Python in-browser WebAssembly engine) with isolated scopes

let pyodideInstance = null;

/**
 * Initializes the Pyodide environment.
 * @param {Function} onStdout Callback function to handle printed text
 * @returns {Promise<any>} The initialized Pyodide instance
 */
export async function initPyodide(onStdout) {
  if (pyodideInstance) {
    // Update stdout and stderr callbacks dynamically
    pyodideInstance.setStdout({
      batched: (text) => {
        if (onStdout) onStdout(text);
      }
    });
    pyodideInstance.setStderr({
      batched: (text) => {
        if (onStdout) onStdout(`Error: ${text}`);
      }
    });
    return pyodideInstance;
  }

  if (!window.loadPyodide) {
    throw new Error("El script de Pyodide no está cargado en index.html.");
  }

  // Load the WASM binary and packages from CDN
  pyodideInstance = await window.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/"
  });

  // Setup standard output capturing
  pyodideInstance.setStdout({
    batched: (text) => {
      if (onStdout) onStdout(text);
    }
  });

  // Setup standard error capturing (redirects to stdout for simplicity in terminal)
  pyodideInstance.setStderr({
    batched: (text) => {
      if (onStdout) onStdout(`Error: ${text}`);
    }
  });

  return pyodideInstance;
}

/**
 * Executes Python code asynchronously in a secure, isolated global dictionary.
 * @param {string} code The Python code string to run
 * @param {Function} onStdout Callback to receive print outputs
 * @returns {Promise<{success: boolean, result: any, runGlobals: any, error: string|null}>}
 */
export async function runCode(code, onStdout) {
  let runGlobals = null;
  try {
    const pyodide = await initPyodide(onStdout);
    
    // Create an isolated dictionary for the execution namespace.
    // This protects internal Pyodide variables and prevents variable leakage.
    runGlobals = pyodide.globals.get('dict')();

    // Run the user's code inside the custom namespace
    const result = await pyodide.runPythonAsync(code, { globals: runGlobals });
    
    return { success: true, result, runGlobals, error: null };
  } catch (error) {
    return { success: false, result: null, runGlobals, error: error.message };
  }
}
