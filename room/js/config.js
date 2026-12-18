// Where Python (Pyodide) is loaded from. The first time you press Run,
// the browser downloads it (about 10 MB, then it is cached).
//
// If it ever stops loading, check the newest version at https://www.npmjs.com/package/pyodide
// and change the version number below.
export const PYODIDE_VERSION = "314.0.8";
export const PYODIDE_BASE =
  window.ROOM_PYODIDE_BASE || `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`;
