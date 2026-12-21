import { GameSwitchLive } from './millon.jsx';
import { nota, notasFinales } from './millon.js';
import { ACTS, pct, notaFinal, notasUnidades } from './acts.js';
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as C from './course.js';
import * as D from './data.js';
import portada from './portada.jpg';
import { student, admin, errMsg } from './api.js';

const UNITS = C.units.map(u => u[0]);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['los', 'las', 'del'].includes(w));
const fmt = d => { if (!d) return '—'; const x = new Date(d); return x.toLocaleDateString('es-CR', { day: '2-digit', month: 'short' }) + ' ' + x.toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' }); };
const ago = d => { const m = (Date.now() - new Date(d)) / 60000; if (m < 2) return 'ahora'; if (m < 60) return 'hace ' + Math.round(m) + ' min'; if (m < 1440) return 'hace ' + Math.round(m / 60) + ' h'; return 'hace ' + Math.round(m / 1440) + ' d'; };
const fmtCed = c => c && c.length === 9 ? `${c[0]}-${c.slice(1, 5)}-${c.slice(5)}` : c;

/* ---------- ingreso del estudiante ---------- */
export function Ingreso({ onStudent, onTeacher }) {
  const [name, setName] = useState('');
  const [ced, setCed] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [net, setNet] = useState(false);
  const submit = async e => {
    e.preventDefault(); setErr(''); setNet(false);
    const n = name.trim().replace(/\s+/g, ' '), c = ced.replace(/\D/g, '');
    if (n.split(' ').length < 2) return setErr('Escribe tu nombre completo: nombre y apellidos.');
    if (c.length < 9 || c.length > 12) return setErr('Revisa la cédula: escribe solo números (9 dígitos; DIMEX 11 o 12).');
    if (!ok) return setErr('Debes aceptar el uso de tus datos para continuar.');
    setBusy(true);
    try { onStudent(await student.login(c, n, true)); }
    catch (x) { const m = errMsg(x); if (m === 'NET') { setNet(true); setErr('No hay conexión con el servidor.'); } else setErr(m); }
    setBusy(false);
  };
  return <div className="gate">
    <motion.div className="gateBox" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
      <img src={portada} alt="Intervenciones en Desarrollo Organizacional · TEC-RH-06 · ULICORI" className="gateImg" width="1672" height="941" />
      <form className="gateForm" onSubmit={submit} noValidate>
        <h1>Ingreso al curso</h1>
        <p className="small">TEC-RH-06 · Intervenciones en Desarrollo Organizacional · Prof. Bryan Gómez Mosquera</p>
        <label>Nombre completo<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Nombre y apellidos" maxLength={120} /></label>
        <label>Cédula<input value={ced} onChange={e => setCed(e.target.value.replace(/[^\d-\s]/g, ''))} inputMode="numeric" autoComplete="off" placeholder="Ej.: 1-1234-5678" maxLength={16} /></label>
        <label className="chk"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />
          <span>Acepto que mi nombre, cédula y avance en el curso se guarden para que el profesor dé seguimiento a mi aprendizaje. Solo el profesor puede verlos y no se usan para otro fin (Ley N.° 8968).</span></label>
        {err && <p className="gateErr" role="alert">{err}</p>}
        <motion.button className="gateBtn" disabled={busy} whileTap={{ scale: .97 }}>{busy ? 'Ingresando…' : 'Ingresar'}</motion.button>
        {net && <button type="button" className="gateGhost" onClick={() => onStudent(student.offline(name.trim()))}>Entrar sin registro (tu avance no llegará al profesor)</button>}
        <p className="small gateHint">Si ya ingresaste antes, usa el mismo nombre y cédula: recuperas tu avance en cualquier dispositivo.</p>
        <button type="button" className="gateLink" onClick={onTeacher}>Ingreso del profesor</button>
      </form>
    </motion.div>
  </div>;
}

/* ---------- ingreso del profesor ---------- */
export function AdminLogin({ onOk, onClose }) {
  const [exists, setExists] = useState(null);
  const [pin, setPin] = useState(''); const [pin2, setPin2] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { admin.exists().then(setExists).catch(() => setErr('No hay conexión con el servidor.')); }, []);
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (exists === false) {
        if (pin.length < 8) throw new Error('CLAVE_CORTA');
        if (pin !== pin2) { setErr('Las claves no coinciden.'); setBusy(false); return; }
        await admin.setup(pin);
      } else await admin.login(pin);
      onOk();
    } catch (x) { const m = errMsg(x); setErr(m === 'NET' ? 'No hay conexión con el servidor.' : m); }
    setBusy(false);
  };
  return <motion.div className="ovl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => e.target === e.currentTarget && onClose()}>
    <motion.form className="dlg" onSubmit={submit} initial={{ y: 30, scale: .96 }} animate={{ y: 0, scale: 1 }} role="dialog" aria-label="Ingreso del profesor">
      <h2 className="h28">{exists === false ? 'Crear clave del profesor' : 'Ingreso del profesor'}</h2>
      {exists === null && !err && <p className="small mt">Conectando…</p>}
      {exists === false && <p className="small mt">Primera vez: crea la clave de administrador (mínimo 8 caracteres). Solo se puede crear una vez; guárdala en un lugar seguro.</p>}
      {exists !== null && <>
        <label className="mt">Clave<input type="password" value={pin} onChange={e => setPin(e.target.value)} autoComplete={exists ? 'current-password' : 'new-password'} autoFocus /></label>
        {exists === false && <label>Repite la clave<input type="password" value={pin2} onChange={e => setPin2(e.target.value)} autoComplete="new-password" /></label>}
      </>}
      {err && <p className="gateErr" role="alert">{err}</p>}
      <div className="row mt"><button className="dark" disabled={busy || exists === null}>{busy ? 'Verificando…' : exists === false ? 'Crear clave y entrar' : 'Entrar'}</button><button type="button" onClick={onClose}>Cancelar</button></div>
    </motion.form>
  </motion.div>;
}

/* ---------- panel del profesor ---------- */
function Dots({ p }) {
  return <span className="dots" aria-label="Avance por unidad">{UNITS.map((u, i) => <i key={u} className={p.done?.[u] ? 'd' : p.visited?.[u] ? 'v' : ''} title={`Unidad ${i + 1}: ${p.done?.[u] ? 'completada' : p.visited?.[u] ? 'vista' : 'sin abrir'}`}>{i + 1}</i>)}</span>;
}
const stats = p => {
  p = p || {};
  const v = UNITS.filter(u => p.visited?.[u]).length, d = UNITS.filter(u => p.done?.[u]).length;
  const pt = { ...(p.pts || {}) }; const mill = pt.mill; delete pt.mill;
  delete pt.retoq;
  return { v, d, pts: Object.values(pt).reduce((a, b) => a + (+b || 0), 0), reto: !!p.done?.reto, mill: mill ?? null, mill1: p.done && 'mill1' in p.done ? p.done.mill1 : null, nf: notasFinales(p), fin: notaFinal(p), nu: notasUnidades(p), nact: ACTS.filter(x => p.acts?.[x.id]).length };
};

export function AdminPanel({ onClose, onLogout, onWorks }) {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('name');
  const [sel, setSel] = useState(null);
  const [pinMode, setPinMode] = useState(false);
  const load = async () => { setErr(''); try { setList(await admin.students()); } catch (x) { const m = errMsg(x); setErr(m === 'NET' ? 'No hay conexión con el servidor.' : m); if (/CLAVE|BLOQ|SIN_ADMIN/.test(String(x.message))) onLogout(); } };
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, []);
  useEffect(() => { document.body.style.overflow = 'hidden'; const k = e => { if (e.key === 'Escape') sel ? setSel(null) : onClose(); }; addEventListener('keydown', k); return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); }; }, [sel]);

  const rows = useMemo(() => {
    const L = (list || []).map(s => ({ ...s, ...stats(s.progress) }));
    const f = norm(q).join(' ');
    const out = L.filter(s => !q.trim() || norm(s.full_name).join(' ').includes(f) || s.cedula.includes(q.replace(/\D/g, '') || '¬'));
    const by = { unid: (a, b) => b.nu.prom - a.nu.prom, mill: (a, b) => b.fin.total - a.fin.total, name: (a, b) => a.full_name.localeCompare(b.full_name, 'es'), last: (a, b) => new Date(b.last_seen) - new Date(a.last_seen), done: (a, b) => b.d - a.d || b.v - a.v, pts: (a, b) => b.pts - a.pts };
    return out.sort(by[sort]);
  }, [list, q, sort]);

  const missing = useMemo(() => {
    if (!list) return [];
    const reg = list.map(s => new Set(norm(s.full_name)));
    return D.people.filter(p => { const t = norm(p[1]); return !reg.some(r => t.filter(w => r.has(w)).length >= 2); });
  }, [list]);

  const sum = useMemo(() => {
    const L = (list || []).map(s => stats(s.progress));
    const week = (list || []).filter(s => Date.now() - new Date(s.last_seen) < 7 * 864e5).length;
    return { n: L.length, week, avg: L.length ? (L.reduce((a, s) => a + s.d, 0) / L.length).toFixed(1) : '0', reto: L.filter(s => s.reto).length };
  }, [list]);

  const csv = () => {
    const head = ['Nombre', 'Cédula', 'Primer ingreso', 'Último ingreso', 'Ingresos', 'Unidades vistas', 'Unidades completadas', 'Puntos', 'Reto relámpago: terminado', 'Reto relámpago: aciertos 1.er intento (de 12)', 'Reto relámpago: nota 1.er intento', 'Reto relámpago: mejor (de 12)', 'Reto relámpago: nota mejor', 'Vacaciones tranquilo: aciertos 1.er intento (de 15)', 'Vacaciones tranquilo: nota 1.er intento', 'Vacaciones tranquilo: mejor (de 15)', 'Vacaciones tranquilo: nota mejor', 'Promedio notas finales (1.er intento)', 'Actividades con nota', ...UNITS.map((u, i) => 'Nota U' + (i + 1) + ' (por puntos)'), 'Promedio unidades (por puntos)', 'Reto relámpago: nota', 'Reto relámpago: origen de la nota', 'Trabajo investigación (35%)', 'Simulación nota 1.er intento', 'Simulación aporte (25%)', 'Examen nota 1.er intento', 'Examen aporte (40%)', 'NOTA FINAL', ...ACTS.map(x => 'Act. ' + x.u.toUpperCase() + ': ' + x.title + ' (nota 1.er intento)'), ...UNITS.map((u, i) => 'U' + (i + 1))];
    const body = rows.map(s => [s.full_name, s.cedula, fmt(s.created_at), fmt(s.last_seen), s.visits, s.v, s.d, s.pts, s.reto ? 'Sí' : 'No', s.nf.reto.primero ?? (s.reto ? 'Sin registro' : ''), s.nf.reto.nota1 ?? '', s.nf.reto.mejor ?? '', s.nf.reto.notaMejor ?? '', s.nf.vac.primero ?? '', s.nf.vac.nota1 ?? '', s.nf.vac.mejor ?? '', s.nf.vac.notaMejor ?? '', s.nf.promedio ?? '', s.nf.cuantas, ...s.nu.us.map(x => x.nota), s.nu.prom, s.nu.reto.nota ?? '', s.nu.reto.fuente === 'repetido' ? `Repitió el reto (${s.nu.reto.pts} pts): no se puede separar` : s.nu.reto.fuente, s.fin.parts[0].aporte, s.fin.parts[1].nota ?? '', s.fin.parts[1].aporte, s.fin.parts[2].nota ?? '', s.fin.parts[2].aporte, s.fin.total, ...ACTS.map(x => s.progress.acts?.[x.id] ? pct(s.progress.acts[x.id].f, s.progress.acts[x.id].t) : ''), ...UNITS.map(u => s.progress.done?.[u] ? 'Completada' : s.progress.visited?.[u] ? 'Vista' : '')]);
    const t = '﻿' + [head, ...body].map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = 'avance-TEC-RH-06-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const del = async s => {
    if (!confirm(`¿Eliminar el registro de ${s.full_name}? Se borra su avance y no se puede deshacer.`)) return;
    try { await admin.del(s.id); setSel(null); load(); } catch (x) { setErr(errMsg(x)); }
  };

  return <motion.div className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} role="dialog" aria-label="Panel del profesor">
    <div className="pTop"><div><p className="modNum">Panel del profesor · TEC-RH-06</p><h2>Avance de los estudiantes</h2></div>
      <div className="row">{onWorks && <button className="pWorks" onClick={onWorks}>📑 Trabajos finales</button>}<button onClick={load}>Actualizar</button><button onClick={csv} disabled={!rows.length}>Exportar CSV</button><button onClick={() => setPinMode(true)}>Cambiar clave</button><button onClick={onLogout}>Salir del modo docente</button><button className="dark" onClick={onClose}>Volver a la clase</button></div></div>
    <GameSwitchLive />
    {err && <p className="gateErr" role="alert">{err}</p>}
    {!list && !err && <p className="mt">Cargando…</p>}
    {list && <>
      <div className="pSum">
        <div><b>{sum.n}</b><span>registrados de {D.people.length} en la lista</span></div>
        <div><b>{sum.week}</b><span>activos en los últimos 7 días</span></div>
        <div><b>{sum.avg}</b><span>unidades completadas en promedio</span></div>
        <div><b>{sum.reto}</b><span>terminaron el reto final</span></div>
      </div>
      <div className="pBar"><input type="search" placeholder="Buscar por nombre o cédula" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar estudiante" />
        <label className="pSort">Ordenar<select value={sort} onChange={e => setSort(e.target.value)}><option value="name">Nombre</option><option value="last">Último ingreso</option><option value="done">Más avance</option><option value="pts">Puntos</option><option value="mill">Nota final</option><option value="unid">Promedio de unidades</option></select></label>
        <span className="pLeg"><i className="d" />completada <i className="v" />vista <i />sin abrir</span></div>
      {!rows.length && <p className="mt">{list.length ? 'Ningún estudiante coincide con la búsqueda.' : 'Todavía no hay estudiantes registrados.'}</p>}
      <ul className="pList">{rows.map(s => <li key={s.id}><button onClick={() => setSel(s)}>
        <span className="pName"><b>{s.full_name}</b><small>{fmtCed(s.cedula)} · {ago(s.last_seen)}</small></span>
        <Dots p={s.progress} />
        <span className="pNum"><b>{s.nu.prom}</b><small>Prom. unidades</small></span>
        <span className="pNum"><b>{s.nu.reto.nota ?? (s.nu.reto.fuente === 'repetido' ? 'Rep.' : '—')}</b><small>Relámpago</small></span>
        <span className="pNum"><b>{s.fin.parts[1].nota ?? '—'}</b><small>Simulación</small></span>
        <span className="pNum"><b>{s.fin.parts[2].nota ?? '—'}</b><small>Examen</small></span>
        <span className="pNum pAvg"><b>{s.fin.total}</b><small>Nota final</small></span>
        <span className="pNum"><b>{s.d}/8</b><small>unidades</small></span>
        <span className="pNum"><b>{s.nact}/{ACTS.length}</b><small>juegos</small></span>
      </button></li>)}</ul>
      {missing.length > 0 && <details className="more mt2"><summary>Sin registrarse todavía ({missing.length} de la lista oficial)</summary><ul className="clean mt">{missing.map(p => <li key={p[1]}>{p[1]}</li>)}</ul><p className="small">Se compara por nombre y apellidos; si alguien se registró con otro nombre, puede aparecer aquí por error.</p></details>}
    </>}
    <AnimatePresence>{sel && <motion.div className="ovl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => e.target === e.currentTarget && setSel(null)}>
      <motion.div className="dlg wide" initial={{ y: 30 }} animate={{ y: 0 }} role="dialog" aria-label={'Detalle de ' + sel.full_name}>
        <p className="modNum">Cédula {fmtCed(sel.cedula)}</p><h2 className="h28">{sel.full_name}</h2>
        <p className="small">Primer ingreso: {fmt(sel.created_at)} · Último: {fmt(sel.last_seen)} · {sel.visits} ingreso{sel.visits === 1 ? '' : 's'}</p>
        <table className="pDet mt"><thead><tr><th>Unidad</th><th>Vista</th><th>Completada</th><th>Puntos</th></tr></thead><tbody>
          {C.units.map((u, i) => <tr key={u[0]}><td><b>{i + 1}.</b> {u[1]}</td><td>{sel.progress.visited?.[u[0]] ? '✓' : '—'}</td><td>{sel.progress.done?.[u[0]] ? '✓' : '—'}</td><td>{sel.progress.pts?.[u[0]] || 0}</td></tr>)}
          <tr><td><b>Reto final</b></td><td>—</td><td>{sel.progress.done?.reto ? '✓' : '—'}</td><td>{sel.progress.pts?.reto || 0}</td></tr>
        </tbody></table>
        {(() => { const F = notaFinal(sel.progress); return <div className="pFinal mt">
          <div className="pFinTop"><h3>Nota final del curso</h3><b>{F.total}</b><span>de 100</span></div>
          <table><thead><tr><th>Componente</th><th>Peso</th><th>Nota</th><th>Aporte</th></tr></thead><tbody>
            {F.parts.map(x => <tr key={x.k}><td>{x.name}</td><td>{x.peso} %</td><td>{x.fijo ? 'Ganado por todos' : x.nota ?? 'Sin hacer (cuenta 0)'}</td><td><b>{x.aporte}</b></td></tr>)}
          </tbody></table>
        </div>; })()}
        {(() => { const N = notasUnidades(sel.progress); return <div className="pUnid mt">
          <h3>Notas por unidad <small>(según los puntos registrados)</small></h3>
          <div className="pUGrid">{N.us.map((x, i) => <div key={x.u} className={'pU' + (x.pts == null ? ' off' : '')}><small>U{i + 1}</small><b>{x.nota}</b><span>{x.pts == null ? 'sin puntos' : `${Math.min(x.pts, x.max)}/${x.max} pts`}{x.excede ? ' *' : ''}</span></div>)}
            <div className="pU avg"><small>Promedio</small><b>{N.prom}</b><span>de 100</span></div>
            <div className="pU"><small>⚡ Relámpago</small><b>{N.reto.nota ?? '—'}</b><span>{N.reto.fuente === 'aciertos' ? 'por aciertos' : N.reto.fuente === 'puntos' ? `${N.reto.pts}/120 pts` : N.reto.fuente === 'repetido' ? `repetido: ${N.reto.pts} pts` : N.reto.fuente}</span></div>
          </div>
          <p className="small">Nota = puntos ÷ máximo de la unidad × 100. Unidad sin puntos = 0. {N.us.some(x => x.excede) && '* Repitió la actividad: se toma el máximo. '}{N.reto.fuente === 'repetido' && 'Reto relámpago repetido: los puntos se sumaron y no se puede separar un intento; si lo hace de nuevo, su nota queda registrada.'}</p>
        </div>; })()}
        {(() => { const A = sel.progress.acts || {}; const hechas = ACTS.filter(x => A[x.id]); return <div className="pActs mt">
          <h3>Todas las actividades <small>({hechas.length} de {ACTS.length} hechas)</small></h3>
          <table><thead><tr><th>Unidad</th><th>Actividad</th><th>Primer intento</th><th>Mejor</th></tr></thead><tbody>
            {ACTS.map(x => { const r = A[x.id]; return <tr key={x.id} className={r ? '' : 'off'}><td>{x.u.replace('u', '')}</td><td>{x.title}</td><td>{r ? `${r.f}/${r.t} · nota ${pct(r.f, r.t)}` : '—'}</td><td>{r ? `nota ${pct(r.b, r.t)}` : '—'}</td></tr>; })}
          </tbody></table>
          <p className="small">Se registra desde el 20 de diciembre de 2026; los juegos hechos antes no guardaban el resultado.</p>
        </div>; })()}
        {(() => { const n = notasFinales(sel.progress); const c = (x, de) => x.primero == null ? '—' : `${x.primero} de ${de} · nota ${x.nota1}`; const m = (x, de) => x.mejor == null ? '—' : `${x.mejor} de ${de} · nota ${x.notaMejor}`; return <div className="pNotas mt">
          <h3>Notas de actividades finales</h3>
          <table><thead><tr><th>Actividad</th><th>Primer intento</th><th>Mejor intento</th></tr></thead><tbody>
            <tr><td>⚡ Reto relámpago final</td><td>{n.reto.primero == null && n.reto.hecho ? 'Hecho, sin nota registrada' : c(n.reto, 12)}</td><td>{m(n.reto, 12)}</td></tr>
            <tr><td>🏖️ ¿Quién quiere irse de vacaciones tranquilo?</td><td>{c(n.vac, 15)}</td><td>{m(n.vac, 15)}</td></tr>
          </tbody></table>
          <p className="pAvgLine">Promedio (primeros intentos): <b>{n.promedio ?? '—'}</b>{n.promedio != null && <small> · promedio simple de {n.cuantas} {n.cuantas === 1 ? 'actividad' : 'actividades'} con nota</small>}</p>
          {n.reto.hecho && n.reto.primero == null && <p className="small">«Sin nota registrada»: hizo el reto antes de que se guardaran los aciertos. Si lo repite, su nota queda registrada.</p>}
        </div>; })()}
        <p className="small mt">«Completada» significa que terminó al menos un juego de la unidad. Los puntos se guardan con el mejor resultado de cada unidad.</p>
        <div className="row mt"><button className="dark" onClick={() => setSel(null)}>Cerrar</button><button className="danger" onClick={() => del(sel)}>Eliminar registro</button></div>
      </motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{pinMode && <ChangePin onClose={() => setPinMode(false)} />}</AnimatePresence>
  </motion.div>;
}

function ChangePin({ onClose }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false);
  const go = async e => { e.preventDefault(); if (a.length < 8) return setMsg('La clave debe tener al menos 8 caracteres.'); if (a !== b) return setMsg('Las claves no coinciden.'); try { await admin.change(a); setOk(true); setMsg('Clave cambiada.'); } catch (x) { setMsg(errMsg(x)); } };
  return <motion.div className="ovl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <form className="dlg" onSubmit={go}><h2 className="h28">Cambiar clave del profesor</h2>
      <label className="mt">Nueva clave<input type="password" value={a} onChange={e => setA(e.target.value)} autoComplete="new-password" /></label>
      <label>Repite la nueva clave<input type="password" value={b} onChange={e => setB(e.target.value)} autoComplete="new-password" /></label>
      {msg && <p className={ok ? 'small' : 'gateErr'} role="status">{msg}</p>}
      <div className="row mt">{!ok && <button className="dark">Guardar</button>}<button type="button" onClick={onClose}>{ok ? 'Listo' : 'Cancelar'}</button></div></form>
  </motion.div>;
}
