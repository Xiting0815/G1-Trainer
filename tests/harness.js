/* Minimaler Test-Runner ohne Abhängigkeiten. */
const results = [];
async function test(name, fn) {
  try { await fn(); results.push([true, name]); console.log('  ✓ ' + name); }
  catch (e) { results.push([false, name, e]); console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'Assertion fehlgeschlagen'); }
function eq(a, b, msg) { if (a !== b) throw new Error((msg || 'Erwartet gleich') + `: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`); }
function summary() {
  const failed = results.filter((r) => !r[0]);
  console.log(`\n${results.length - failed.length}/${results.length} bestanden`);
  return failed.length;
}
module.exports = { test, assert, eq, summary };
