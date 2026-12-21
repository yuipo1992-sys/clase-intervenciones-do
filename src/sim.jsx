import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as D from './data.js';
import { useGame, useActRecord, party } from './App.jsx';

const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } };
const mix = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

/* =====================================================================
   RULETA DE EQUIPOS DEL PROYECTO (solo docente)
   ===================================================================== */
const SIZE = 3;
const COLORS = ['#7C3AED', '#C4F82A', '#111827', '#a78bfa', '#5b21b6', '#e4f7a1'];
const INK = ['#fff', '#111827', '#fff', '#111827', '#fff', '#111827'];
const initRoster = () => D.people.map(p => ({ s: p[0], f: p[1], on: true }));

export function GroupWheel() {
  const saved = ls.get('do-grupos', null);
  const [roster, setRoster] = useState(saved?.roster || initRoster());
  const [groups, setGroups] = useState(saved?.groups || []);
  const [cur, setCur] = useState(saved?.cur || []);
  const [mode, setMode] = useState(saved?.mode || 'join');
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState(null);
  const [extra, setExtra] = useState('');
  const [setup, setSetup] = useState(!saved || (!saved.groups?.length && !saved.cur?.length));
  useEffect(() => { ls.set('do-grupos', { roster, groups, cur, mode }); }, [roster, groups, cur, mode]);

  const used = useMemo(() => new Set([...groups.flat(), ...cur].map(p => p.f)), [groups, cur]);
  const pool = roster.filter(p => p.on && !used.has(p.f));
  const present = roster.filter(p => p.on).length;
  const finished = pool.length === 0 && cur.length === 0 && groups.length > 0;
  // Cuando quedan menos de 3 sin grupo y no se está armando ninguno:
  const leftover = !spinning && cur.length === 0 && pool.length > 0 && pool.length < SIZE && groups.length > 0;

  const closeGroup = g => { setGroups(gs => [...gs, g]); setCur([]); party(70); };
  const spin = () => {
    if (spinning || !pool.length) return;
    const k = rnd(pool.length), a = 360 / pool.length, mid = k * a + a / 2;
    const target = rot + 360 * 5 + (((-mid - rot) % 360) + 360) % 360;
    setPicked(null); setSpinning(true); setRot(target);
    setTimeout(() => {
      const p = pool[k]; setPicked(p); setSpinning(false);
      const g = [...cur, p];
      if (g.length >= SIZE || pool.length === 1) closeGroup(g); else setCur(g);
    }, 3600);
  };
  const distribute = () => { // sumar sobrantes a grupos distintos, al azar
    const idx = mix(groups.map((_, i) => i)); const gs = groups.map(g => [...g]);
    pool.forEach((p, i) => gs[idx[i % idx.length]].push(p));
    setGroups(gs); party(90);
  };
  const smallGroup = () => { closeGroup([...pool]); };
  const all = () => {
    if (spinning) return;
    const rest = mix(pool); const gs = [...groups]; let g = [...cur];
    rest.forEach(p => { g.push(p); if (g.length === SIZE) { gs.push(g); g = []; } });
    if (g.length) {
      if ((mode === 'join' || g.length === 1) && gs.length) { const idx = mix(gs.map((_, i) => i)); g.forEach((p, i) => { gs[idx[i % idx.length]] = [...gs[idx[i % idx.length]], p]; }); }
      else gs.push(g);
    }
    setGroups(gs); setCur([]); party(120);
  };
  const reset = () => { if (!confirm('¿Borrar los grupos y empezar de nuevo?')) return; setGroups([]); setCur([]); setPicked(null); setSetup(true); };
  const text = () => groups.map((g, i) => `Grupo ${i + 1}: ` + g.map(p => p.f).join(', ')).join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text()); alertMsg('Grupos copiados.'); } catch (e) { alertMsg('No se pudo copiar.'); } };
  const [msg, alertMsg] = useState('');
  const plan = (() => { const n = present, full = Math.floor(n / SIZE), r = n % SIZE; if (!r) return `${full} grupos de 3`; if (r === 1) return `${full - 1} grupos de 3 y 1 grupo de 4`; return mode === 'join' ? `${full - 2} grupos de 3 y 2 grupos de 4` : `${full} grupos de 3 y 1 grupo de 2`; })();

  if (setup) return <div className="gwRoot">
    <div className="card bgw">
      <p className="kicker">1. ¿Quiénes están presentes?</p>
      <p className="small">Desmarca a quien no vino hoy. Presentes: <b>{present}</b> de {roster.length} · Resultado: <b>{plan}</b>.</p>
      <div className="gwList">{roster.map((p, i) => <label key={p.f} className={'gwP' + (p.on ? ' on' : '')}><input type="checkbox" checked={p.on} onChange={e => setRoster(r => r.map((x, j) => j === i ? { ...x, on: e.target.checked } : x))} />{p.f}</label>)}</div>
      <form className="row mt" onSubmit={e => { e.preventDefault(); const n = extra.trim().replace(/\s+/g, ' '); if (n.length < 3 || roster.some(p => p.f.toLowerCase() === n.toLowerCase())) return; setRoster(r => [...r, { s: n.split(' ').slice(0, 2).join(' '), f: n, on: true }]); setExtra(''); }}>
        <input className="gwIn" value={extra} onChange={e => setExtra(e.target.value)} placeholder="Agregar a alguien que no está en la lista" aria-label="Agregar persona" /><button>Agregar</button></form>
      <p className="kicker mt2">2. Si al final sobran 2 personas</p><p className="small">Si sobra 1, siempre se suma a un grupo (queda de 4).</p>
      <div className="seg" role="radiogroup">
        <button role="radio" aria-checked={mode === 'join'} className={mode === 'join' ? 'on' : ''} onClick={() => setMode('join')}>Sumarlas a otros grupos (quedan grupos de 4)</button>
        <button role="radio" aria-checked={mode === 'small'} className={mode === 'small' ? 'on' : ''} onClick={() => setMode('small')}>Formar un grupo de 2</button>
      </div>
      <div className="row mt2"><button className="dark" disabled={present < 2} onClick={() => setSetup(false)}>Ir a la ruleta →</button><button onClick={() => setRoster(initRoster())}>Restablecer lista</button></div>
    </div>
  </div>;

  const n = pool.length, a = n ? 360 / n : 360, R = 190, fs = n > 22 ? 11 : n > 14 ? 13 : 15;
  const arc = i => { const s = (i * a - 90) * Math.PI / 180, e = ((i + 1) * a - 90) * Math.PI / 180; return `M200 200 L${200 + R * Math.cos(s)} ${200 + R * Math.sin(s)} A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${200 + R * Math.cos(e)} ${200 + R * Math.sin(e)} Z`; };
  return <div className="gwRoot">
    <div className="gwTop">
      <div className="gwWheel">
        <span className="gwPtr" aria-hidden="true" />
        <motion.svg viewBox="0 0 400 400" animate={{ rotate: rot }} transition={{ duration: spinning ? 3.5 : 0, ease: [0.12, 0.8, 0.2, 1] }} aria-label={`Ruleta con ${n} nombres`} role="img">
          {n === 1 ? <circle cx="200" cy="200" r={R} fill={COLORS[0]} /> : pool.map((p, i) => <path key={p.f} d={arc(i)} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="1.5" />)}
          {pool.map((p, i) => { const m = i * a + a / 2; return <text key={p.f + 't'} transform={`rotate(${m - 90} 200 200)`} x="372" y="200" dy=".35em" textAnchor="end" fontSize={fs} fontWeight="700" fill={INK[i % INK.length]}>{p.s.length > 16 ? p.s.slice(0, 15) + '…' : p.s}</text>; })}
        </motion.svg>
        <span className="gwHub" aria-hidden="true">{n}</span>
        {!n && !finished && <div className="gwEmpty">Sin nombres</div>}
      </div>
      <div className="gwSide">
        <p className="kicker">Grupo {groups.length + (cur.length || !finished ? 1 : 0)}{finished ? '' : ' en formación'}</p>
        {!finished && <div className="gwSlots">{Array.from({ length: SIZE }).map((_, i) => <motion.span key={i + (cur[i]?.f || '')} className={'gwSlot' + (cur[i] ? ' full' : '')} initial={cur[i] ? { scale: .6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }}>{cur[i] ? cur[i].f : 'Integrante ' + (i + 1)}</motion.span>)}</div>}
        <AnimatePresence>{picked && !spinning && <motion.p key={picked.f} className="gwPick" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>🎯 {picked.f}</motion.p>}</AnimatePresence>
        {leftover ? <div className="gwLeft">
          <p><b>Sobra{pool.length > 1 ? 'n' : ''} {pool.length}:</b> {pool.map(p => p.f).join(' y ')}.</p>
          <div className="row mt">{mode === 'join' || pool.length === 1 ? <button className="dark" onClick={distribute}>Sumar{pool.length > 1 ? 'los' : 'la'} a otros grupos al azar</button> : <button className="dark" onClick={smallGroup}>Formar grupo de {pool.length}</button>}
            {pool.length > 1 && <button onClick={() => setMode(mode === 'join' ? 'small' : 'join')}>{mode === 'join' ? 'Mejor un grupo de 2' : 'Mejor sumarlos a otros'}</button>}</div>
        </div> : !finished && <div className="row mt">
          <motion.button className="gwSpin" onClick={spin} disabled={spinning || !n} whileTap={{ scale: .96 }}>{spinning ? 'Girando…' : 'Girar ruleta'}</motion.button>
          <button onClick={all} disabled={spinning || !n}>Armar todos de una vez</button>
        </div>}
        {finished && <p className="gwDone">✓ Todos tienen grupo: {groups.length} grupos.</p>}
        <div className="row mt"><button onClick={() => setSetup(true)} disabled={spinning}>Lista y opciones</button><button onClick={reset} disabled={spinning}>Empezar de nuevo</button></div>
      </div>
    </div>
    {groups.length > 0 && <>
      <div className="gwGroups">{groups.map((g, i) => <motion.div key={i} className="gwG" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <b>Grupo {i + 1}</b><ol>{g.map(p => <li key={p.f}>{p.f}</li>)}</ol></motion.div>)}</div>
      <div className="row mt"><button className="dark" onClick={copy}>Copiar grupos</button><button onClick={() => { document.body.classList.add('printGroups'); window.print(); setTimeout(() => document.body.classList.remove('printGroups'), 500); }}>Imprimir</button>{msg && <span className="small" role="status">{msg}</span>}</div>
    </>}
    <p className="small mt">Los grupos quedan guardados en este dispositivo hasta que presiones «Empezar de nuevo».</p>
  </div>;
}

/* =====================================================================
   SIMULACIÓN DE DIAGNÓSTICO ORGANIZACIONAL (empresa y datos ficticios)
   ===================================================================== */
const BUDGET = 10;
const SOURCES = [
  { id: 'ind', t: 'Revisar indicadores de RR. HH.', h: 2, kind: 'Cuantitativa', who: 'Registros', facts: ['Rotación anual: subió de 18 % a 34 % en los últimos 8 meses.', 'El 70 % de las renuncias son del turno de noche.', 'Ausentismo: 6,1 % (antes 3,2 %).', 'Quejas de clientes por tiempo de respuesta: +40 % desde que se cambió el sistema de atención (CRM), hace 9 meses.'] },
  { id: 'enc', t: 'Aplicar encuesta de clima', h: 4, kind: 'Cuantitativa', who: '78 de 85 personas', facts: ['% favorable por dimensión: Compañerismo 82 %, Compromiso con la empresa 71 %, Reconocimiento 55 %, Liderazgo 41 % (turno de noche: 28 %), Herramientas de trabajo 38 %, Carga de trabajo 35 %.', 'Lectura clave: el compromiso es alto; lo bajo es liderazgo, herramientas y carga.'] },
  { id: 'gf', t: 'Grupo focal con agentes', h: 3, kind: 'Cualitativa', who: '8 agentes de los 3 turnos', facts: ['«Con el sistema nuevo cada caso tarda el doble y nadie nos capacitó».', '«El supervisor de noche revisa cada llamada y nos llama la atención frente a todos».', '«Nos piden 60 casos por turno y además calidad perfecta: no se puede las dos cosas».'] },
  { id: 'sal', t: 'Analizar entrevistas de salida', h: 2, kind: 'Cualitativa', who: '12 personas que renunciaron', facts: ['8 de 12 mencionan el trato del supervisor.', '5 de 12 mencionan la carga de trabajo.', '1 de 12 menciona el salario.'] },
  { id: 'ger', t: 'Entrevistar al gerente regional', h: 1, kind: 'Cualitativa', who: '1 persona', facts: ['«La gente de ahora no aguanta presión; les falta motivación».', '«Quiero un taller motivacional el mes que viene».', 'Ojo: es una sola voz y ya trae una solución decidida.'] },
  { id: 'obs', t: 'Observar el puesto de trabajo', h: 2, kind: 'Cualitativa', who: '2 turnos observados', facts: ['El sistema se congela varias veces por hora; los agentes llevan hojas de cálculo paralelas.', 'El supervisor de noche interrumpe llamadas en curso para corregir.'] },
  { id: 'mer', t: 'Comparar salarios con el mercado', h: 3, kind: 'Cuantitativa', who: 'Estudio salarial del sector', facts: ['Los salarios están en la mediana del mercado para puestos similares.', 'El salario no explica por sí solo el aumento de la rotación.'] },
  { id: 'man', t: 'Revisar procedimientos y manuales', h: 1, kind: 'Documental', who: 'Documentos internos', facts: ['El manual del sistema nuevo está solo en inglés.', 'Las metas de casos por turno las fijó la casa matriz antes del cambio de sistema y no se ajustaron.'] }
];
const CAUSES = [
  { id: 'sup', t: 'Estilo de supervisión punitivo en el turno de noche', ok: true, ev: ['enc', 'gf', 'sal', 'obs'] },
  { id: 'crm', t: 'Cambio de sistema sin capacitación ni manual en español', ok: true, ev: ['ind', 'gf', 'obs', 'man'] },
  { id: 'met', t: 'Metas contradictorias que no se ajustaron a la nueva herramienta', ok: true, ev: ['gf', 'man', 'enc'] },
  { id: 'mot', t: 'Falta de motivación o compromiso del personal', ok: false, why: 'La encuesta muestra 71 % de compromiso: la gente quiere a la empresa; lo que falla es cómo se trabaja.' },
  { id: 'sal', t: 'Salarios bajos', ok: false, why: 'Los salarios están en la mediana del mercado y solo 1 de 12 renuncias lo menciona.' },
  { id: 'sel', t: 'Mala selección del personal', ok: false, why: 'Ninguna evidencia apunta a la selección: el problema empezó con el cambio de sistema.' }
];
const PLANS = [
  { id: 'tal', t: 'Taller motivacional para todo el personal (lo que pidió el gerente)', pts: 0, fb: 'Responde a una causa que la evidencia descartó. Saltar a la solución antes del diagnóstico es el error más común.' },
  { id: 'int', t: 'Plan integrado: formación y coaching en liderazgo para supervisores, capacitación en el sistema con guía en español y revisión de metas con la casa matriz', pts: 15, fb: 'Ataca las tres causas en tres niveles (individual, grupal y organizacional). Es la intervención que respalda el diagnóstico.' },
  { id: 'des', t: 'Despedir al supervisor del turno de noche', pts: 5, fb: 'Toca una causa real, pero sin debido proceso ni intento de desarrollo, y deja intactas las otras dos causas.' },
  { id: 'aum', t: 'Aumento salarial general', pts: 0, fb: 'Alto costo y poco efecto: el salario no es la causa según la evidencia.' }
];
const INDIC = [
  { id: 'rot', t: 'Rotación del personal', ok: true },
  { id: 'aus', t: 'Ausentismo', ok: true },
  { id: 'lid', t: '% favorable en liderazgo (encuesta de seguimiento)', ok: true },
  { id: 'tr', t: 'Tiempo de respuesta y quejas de clientes', ok: true },
  { id: 'asi', t: 'Cantidad de personas que asistieron a las capacitaciones', ok: false },
  { id: 'cor', t: 'Cantidad de correos enviados sobre el plan', ok: false }
];
const ETHICS = [
  { id: 'dar', t: 'Darle los nombres: él es el gerente.', ok: false, fb: 'Rompe la confidencialidad prometida. La próxima vez nadie hablará con sinceridad y podría haber represalias.' },
  { id: 'agr', t: 'Negarse con respeto: explicar que se prometió confidencialidad y entregar los resultados agregados y anónimos.', ok: true, fb: 'Correcto. La confidencialidad es la base de la confianza en el diagnóstico.' },
  { id: 'pis', t: 'No dar nombres, pero sí pistas del turno y el puesto de quienes se quejaron.', ok: false, fb: 'En un grupo de 8 personas las pistas identifican a la persona igual que el nombre.' }
];
const STEPS = ['Caso', 'Evidencia', 'Dilema', 'Diagnóstico', 'Intervención', 'Resultado'];

export function DiagSim() {
  const { addXp, finish } = useGame(); const rec = useActRecord();
  const [step, setStep] = useState(0);
  const [got, setGot] = useState([]);
  const [eth, setEth] = useState(null);
  const [causes, setCauses] = useState([]);
  const [plan, setPlan] = useState(null);
  const [ind, setInd] = useState([]);
  const [scored, setScored] = useState(false);
  const spent = got.reduce((s, id) => s + SOURCES.find(x => x.id === id).h, 0);
  const left = BUDGET - spent;
  const go = s => { setStep(s); setTimeout(() => { const el = document.getElementById('dsim'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); };
  const toggle = (arr, set, id, max) => set(arr.includes(id) ? arr.filter(x => x !== id) : arr.length < max ? [...arr, id] : arr);

  const res = useMemo(() => {
    const has = id => got.includes(id);
    const quant = ['ind', 'enc', 'mer'].some(has), qual = ['gf', 'sal', 'obs'].some(has);
    const voices = got.filter(x => x !== 'ger').length;
    let ev = (quant ? 10 : 0) + (qual ? 10 : 0) + (voices >= 3 ? 5 : 0) + (['enc', 'gf', 'sal', 'obs'].some(has) && ['ind', 'gf', 'obs', 'man'].some(has) ? 5 : 0);
    const evNotes = [];
    if (!quant) evNotes.push('Faltó una fuente cuantitativa (indicadores, encuesta o estudio salarial) para dimensionar el problema.');
    if (!qual) evNotes.push('Faltó una fuente cualitativa (grupo focal, entrevistas de salida u observación) para entender el porqué.');
    if (voices < 3) evNotes.push('Usaste pocas fuentes: triangular con al menos tres reduce el sesgo.');
    if (has('ger') && voices < 2) evNotes.push('Depender de la opinión del gerente lleva a confirmar la solución que él ya traía.');
    const dx = causes.map(id => CAUSES.find(c => c.id === id));
    const hit = dx.filter(c => c.ok), miss = CAUSES.filter(c => c.ok && !causes.includes(c.id)), wrong = dx.filter(c => !c.ok);
    const dxPts = Math.max(0, hit.length * 10 - wrong.length * 7);
    const unsupported = hit.filter(c => !c.ev.some(has));
    const pl = PLANS.find(p => p.id === plan);
    const indPts = Math.max(0, Math.min(10, ind.reduce((s, id) => s + (INDIC.find(x => x.id === id).ok ? 5 : -4), 0)));
    const e = ETHICS.find(x => x.id === eth);
    const total = ev + (e?.ok ? 15 : 0) + dxPts + (pl?.pts || 0) + indPts;
    return { ev, evNotes, hit, miss, wrong, dxPts, unsupported, pl, indPts, e, total };
  }, [got, causes, plan, ind, eth]);

  useEffect(() => { if (step === 5) rec(Math.max(0, Math.min(100, Math.round(res.total))), 100); if (step === 5 && !scored) { setScored(true); addXp(Math.round(res.total / 4)); finish('u3'); if (res.total >= 85) party(160); } }, [step]);
  const restart = () => { setGot([]); setEth(null); setCauses([]); setPlan(null); setInd([]); setScored(false); go(0); };
  const level = res.total >= 85 ? ['Diagnóstico de nivel profesional', 'ok'] : res.total >= 65 ? ['Buen diagnóstico, con detalles por ajustar', 'mid'] : ['Diagnóstico incompleto: repite la simulación', 'bad'];

  return <div className="dsim" id="dsim">
    <ol className="dsSteps" aria-label="Etapas de la simulación">{STEPS.map((s, i) => <li key={s} className={i === step ? 'on' : i < step ? 'ok' : ''}><span>{i < step ? '✓' : i + 1}</span>{s}</li>)}</ol>
    <AnimatePresence mode="wait">
      <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .25 }}>
        {step === 0 && <div>
          <p className="dsTag">Empresa y datos ficticios, creados para practicar</p>
          <h4 className="dsH">Transvía Global · Centro de servicio al cliente, Heredia</h4>
          <p>Transvía Global es una empresa transnacional de logística con sede en el extranjero. Su centro de servicio en Costa Rica tiene <b>85 personas en tres turnos</b>. En los últimos meses subió la rotación, aumentaron las ausencias y crecieron las quejas de los clientes.</p>
          <div className="speech mt"><p className="kicker">El gerente regional te dice:</p><p>«La gente no se compromete. Ya lo tengo claro: quiero un taller motivacional el mes que viene. Usted solo organícelo».</p></div>
          <p className="mt"><b>Tu rol:</b> técnico(a) de Recursos Humanos. Antes de aceptar la solución, harás un diagnóstico: reunir evidencia, encontrar las causas y recomendar una intervención que se pueda medir.</p>
          <p className="small">Tienes <b>{BUDGET} horas</b> para recolectar información. Elige bien: no alcanza para todo.</p>
          <div className="row mt"><button className="dark" onClick={() => go(1)}>Empezar el diagnóstico →</button></div>
        </div>}

        {step === 1 && <div>
          <div className="dsBudget"><span>Horas disponibles</span><div className="dsMeter"><motion.i animate={{ width: (left / BUDGET * 100) + '%' }} /></div><b>{left} de {BUDGET} h</b></div>
          <p className="small mt">Toca una técnica para aplicarla. La evidencia aparece abajo. Puedes quitarla mientras no avances.</p>
          <div className="dsSrc">{SOURCES.map(s => { const on = got.includes(s.id), can = on || s.h <= left; return <button key={s.id} className={'dsS' + (on ? ' on' : '')} disabled={!can} onClick={() => toggle(got, setGot, s.id, 99)} aria-pressed={on}>
            <span className="dsSt">{s.t}</span><span className="dsSm"><span>{s.kind}</span><span>{s.h} h</span></span></button>; })}</div>
          <p className="kicker mt2">Tu evidencia ({got.length})</p>
          {!got.length && <p className="small">Todavía no has aplicado ninguna técnica.</p>}
          <div className="dsEv"><AnimatePresence>{got.map(id => { const s = SOURCES.find(x => x.id === id); return <motion.div key={id} className="dsE" layout initial={{ opacity: 0, y: 14, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .95 }}>
            <p className="dsEh"><b>{s.t}</b><span>{s.who}</span></p><ul>{s.facts.map(f => <li key={f}>{f}</li>)}</ul></motion.div>; })}</AnimatePresence></div>
          <div className="row mt2"><button onClick={() => go(0)}>← Caso</button><button className="dark" disabled={got.length < 2} onClick={() => go(2)}>{got.length < 2 ? 'Aplica al menos 2 técnicas' : 'Continuar →'}</button></div>
        </div>}

        {step === 2 && <div>
          <h4 className="dsH">Un dilema en el pasillo</h4>
          <div className="speech"><p className="kicker">El gerente regional te detiene:</p><p>«Me contaron que en el grupo focal hablaron mal del supervisor de noche. Páseme los nombres de quienes se quejaron, para hablar con ellos».</p></div>
          <p className="mt"><b>¿Qué haces?</b></p>
          <div className="opts dsOpts">{ETHICS.map(o => <button key={o.id} className={eth === o.id ? (o.ok ? 'ok' : 'no') : eth && o.ok ? 'ok' : ''} disabled={!!eth} onClick={() => setEth(o.id)}>{o.t}</button>)}</div>
          {eth && <motion.p className={'dsFb ' + (res.e.ok ? 'ok' : 'bad')} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{res.e.fb}</motion.p>}
          <div className="row mt2"><button onClick={() => go(1)}>← Evidencia</button><button className="dark" disabled={!eth} onClick={() => go(3)}>Continuar →</button></div>
        </div>}

        {step === 3 && <div>
          <h4 className="dsH">¿Cuáles son las causas raíz?</h4>
          <p>Con base en tu evidencia, elige <b>hasta 3 causas</b>. Recuerda: un síntoma (rotación, quejas) no es una causa.</p>
          <details className="more mt"><summary>Ver mi evidencia</summary><div className="dsEv sm">{got.map(id => { const s = SOURCES.find(x => x.id === id); return <div key={id} className="dsE"><p className="dsEh"><b>{s.t}</b></p><ul>{s.facts.map(f => <li key={f}>{f}</li>)}</ul></div>; })}</div></details>
          <div className="dsChk mt">{CAUSES.map(c => <label key={c.id} className={'check' + (causes.includes(c.id) ? ' on' : '')}><input type="checkbox" checked={causes.includes(c.id)} disabled={!causes.includes(c.id) && causes.length >= 3} onChange={() => toggle(causes, setCauses, c.id, 3)} />{c.t}</label>)}</div>
          <p className="small">{causes.length} de 3 elegidas</p>
          <div className="row mt2"><button onClick={() => go(2)}>← Dilema</button><button className="dark" disabled={!causes.length} onClick={() => go(4)}>Continuar →</button></div>
        </div>}

        {step === 4 && <div>
          <h4 className="dsH">Recomienda la intervención</h4>
          <div className="opts dsOpts">{PLANS.map(p => <button key={p.id} className={plan === p.id ? 'sel' : ''} aria-pressed={plan === p.id} onClick={() => setPlan(p.id)}>{p.t}</button>)}</div>
          <p className="mt"><b>¿Con qué indicadores medirás el impacto?</b> Elige hasta 3.</p>
          <div className="dsChk">{INDIC.map(c => <label key={c.id} className={'check' + (ind.includes(c.id) ? ' on' : '')}><input type="checkbox" checked={ind.includes(c.id)} disabled={!ind.includes(c.id) && ind.length >= 3} onChange={() => toggle(ind, setInd, c.id, 3)} />{c.t}</label>)}</div>
          <div className="row mt2"><button onClick={() => go(3)}>← Diagnóstico</button><button className="dark" disabled={!plan || !ind.length} onClick={() => go(5)}>Ver mi resultado →</button></div>
        </div>}

        {step === 5 && <div>
          <div className={'dsScore ' + level[1]}><motion.b initial={{ scale: .5 }} animate={{ scale: 1 }}>{res.total}</motion.b><span>de 100<br /><strong>{level[0]}</strong></span></div>
          <div className="dsRes">
            <div><p className="dsRh"><span>Evidencia</span><b>{res.ev}/30</b></p>{res.evNotes.length ? <ul>{res.evNotes.map(x => <li key={x}>{x}</li>)}</ul> : <p>Triangulaste datos cuantitativos y cualitativos de varias fuentes. Así se hace.</p>}</div>
            <div><p className="dsRh"><span>Ética</span><b>{res.e?.ok ? 15 : 0}/15</b></p><p>{res.e?.fb}</p></div>
            <div><p className="dsRh"><span>Diagnóstico</span><b>{res.dxPts}/30</b></p><ul>
              {res.hit.map(c => <li key={c.id} className="ok">✓ {c.t}{res.unsupported.includes(c) && <em> · acertaste, pero sin evidencia que lo respalde en tu recolección</em>}</li>)}
              {res.wrong.map(c => <li key={c.id} className="bad">✗ {c.t}: {c.why}</li>)}
              {res.miss.map(c => <li key={c.id} className="miss">Te faltó: {c.t}</li>)}</ul></div>
            <div><p className="dsRh"><span>Intervención</span><b>{res.pl?.pts}/15</b></p><p>{res.pl?.fb}</p></div>
            <div><p className="dsRh"><span>Seguimiento</span><b>{res.indPts}/10</b></p><p>{ind.map(id => INDIC.find(x => x.id === id)).map(x => (x.ok ? '✓ ' : '✗ ') + x.t).join(' · ')}. {ind.some(id => !INDIC.find(x => x.id === id).ok) ? 'Contar actividades no mide impacto: mide si cambió el problema.' : 'Miden si el problema realmente cambió.'}</p></div>
          </div>
          <div className="speech mt"><p className="kicker">Lección del caso</p><p>El gerente pidió un taller motivacional, pero la evidencia mostró un compromiso alto y tres causas en la forma de trabajar: la supervisión, el sistema y las metas. Diagnosticar antes de intervenir evita gastar en la solución equivocada.</p></div>
          <div className="row mt2"><button className="dark" onClick={restart}>Repetir la simulación</button></div>
        </div>}
      </motion.div>
    </AnimatePresence>
  </div>;
}
