// Registro de todas las actividades con nota. El id se deriva del título del juego.
export const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(juego|simulacion): /, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const L = [
  ['u1', 'Juego: ordena la historia del DO'],
  ['u1', 'Juego: ¿qué rol de RR. HH. es?'],
  ['u1', 'Juego: ¿es una intervención de DO?'],
  ['u2', 'Juego: ¿cultura o clima?'],
  ['u2', 'Juego: interpreta la encuesta'],
  ['u3', 'Juego: diagnóstico bien hecho'],
  ['u3', 'Simulación: diagnóstico organizacional completo'],
  ['u4', 'Juego: ¿qué tipo de intervención es?'],
  ['u4', 'Juego: practica GROW'],
  ['u4', 'Juego: ¿qué intervención elegir?'],
  ['u5', 'Juego: ¿quién escucha de verdad?'],
  ['u6', 'Juego: ¿qué tipo de conflicto es?'],
  ['u6', 'Juego: elige la técnica'],
  ['u6', 'Juego: ¿es comunicación no violenta?'],
  ['u7', 'Juego: ¿es SMART?'],
  ['u8', 'Juego: ¿operativa o estratégica?'],
  ['u8', 'Juego: dilemas éticos']
];
export const ACTS = L.map(([u, t]) => ({ id: slug(t), u, title: t.replace(/^Juego: /, '') }));

// Une resultados: el primer intento del servidor manda; el mejor es el máximo.
export const mergeActs = (local, server) => {
  const out = { ...(local || {}) };
  Object.entries(server || {}).forEach(([k, s]) => {
    const l = out[k];
    out[k] = l ? { f: s.f, b: Math.max(s.b, l.b), t: s.t } : s;
  });
  return out;
};
export const pct = (n, t) => Math.round((n / t) * 100);

// ---------- Nota final del curso ----------
// Pesos (suman 100). El trabajo de investigación: todos tienen el 35 %.
export const PESOS = { inv: 35, sim: 25, exam: 40 };
export const SIM_ID = slug('Simulación: diagnóstico organizacional completo');
// Lo que no se ha hecho cuenta como 0.
export const notaFinal = p => {
  p = p || {}; const a = p.acts || {}, d = p.done || {};
  const sim = a[SIM_ID] ? pct(a[SIM_ID].f, a[SIM_ID].t) : null;
  const exam = 'mill1' in d ? Math.round(d.mill1 / 15 * 100) : null;
  const parts = [
    { k: 'inv', name: 'Trabajo de investigación', peso: PESOS.inv, nota: 100, fijo: true },
    { k: 'sim', name: 'Simulación: diagnóstico organizacional completo', peso: PESOS.sim, nota: sim },
    { k: 'exam', name: 'Examen: ¿Quién quiere irse de vacaciones tranquilo?', peso: PESOS.exam, nota: exam }
  ].map(x => ({ ...x, aporte: x.nota == null ? 0 : Math.round(x.nota * x.peso) / 100 }));
  const total = Math.round(parts.reduce((s, x) => s + x.aporte, 0) * 10) / 10;
  return { parts, total, faltan: parts.filter(x => x.nota == null).map(x => x.k) };
};
