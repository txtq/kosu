/* Just enough of a browser for types.js and quiz.js to load in JavaScriptCore, which every Mac has. */
globalThis.window = globalThis; globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.matchMedia = () => ({ matches: false }); globalThis.document = { head: { insertAdjacentHTML() {} } }; globalThis.scriptArgs = typeof arguments === 'undefined' ? [] : [...arguments];
