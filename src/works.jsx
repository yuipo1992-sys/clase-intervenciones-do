import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { admin, errMsg } from './api.js';

// Temas oficiales según el documento «Trabajo final de investigación» (público para los estudiantes).
const TEMAS = {
  1: 'El clima organizacional y su influencia en el desempeño laboral',
  2: 'La cultura organizacional y su impacto en el comportamiento de los colaboradores',
  3: 'El liderazgo como herramienta de desarrollo organizacional',
  4: 'La resistencia al cambio en las organizaciones',
  5: 'La comunicación organizacional y su impacto en la productividad',
  6: 'El manejo de conflictos en el entorno laboral',
  7: 'El trabajo en equipo y su influencia en la efectividad organizacional',
  8: 'El bienestar laboral y su impacto en el desarrollo organizacional',
  9: 'La retroalimentación y el coaching como herramientas de desarrollo organizacional'
};

/* ---------- vista visual (ficha por grupo) ---------- */
const find = (w, re) => w.slides.find(s => re.test(s.t));
const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const AV = ['#7C3AED', '#C4F82A', '#f472b6', '#38bdf8'];
const ICONS = [[/encuesta|cuestionario/i, '📋'], [/entrevista/i, '🎙️'], [/observ|inspecci/i, '👁️'], [/focal/i, '👥'], [/registro|indicador|métrica|rotaci|revisi/i, '📊'], [/foda/i, '🧭'], [/evaluaci|competenc/i, '✅'], [/muestra|población|línea base/i, '🎯']];
const icon = t => (ICONS.find(([r]) => r.test(t)) || [0, '🔎'])[1];
const pct = m => { const x = String(m).match(/(\d+(?:[.,]\d+)?)\s*%/); return x ? Math.min(100, parseFloat(x[1].replace(',', '.'))) : null; };
const splitAuthor = t => { const i = t.indexOf(':'); return i > 0 && i < 70 ? [t.slice(0, i), t.slice(i + 1).trim()] : [null, t]; };
const rise = { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .5 } };

function Ring({ value, label, big }) {
  const p = /^\s*[≤<]/.test(value) ? null : pct(value);
  return <motion.div className="vRing" {...rise}>
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="50" className="vRingBg" />
      {p != null && <motion.circle cx="60" cy="60" r="50" className="vRingFg" pathLength="100" strokeDasharray="100" initial={{ strokeDashoffset: 100 }} whileInView={{ strokeDashoffset: 100 - p }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />}
    </svg>
    <b className={p == null ? 'vRingTxt sm' : 'vRingTxt'}>{big || value}</b>
    <span>{label}</span>
  </motion.div>;
}

function Section({ k, t, children, tone }) {
  return <motion.section className={'vSec ' + (tone || '')} {...rise}>
    <p className="vK">{k}</p><h3>{t}</h3>{children}
  </motion.section>;
}

function Ficha({ w }) {
  const prob = w.slides[0], teo = find(w, /teór/i), dx = find(w, /diagn/i), obj = find(w, /objetivo/i), plan = w.slides.find(s => s.plan), ind = w.slides.find(s => s.ind) || find(w, /indicador|evaluaci/i), fin = w.slides[w.slides.length - 1];
  const strat = w.slides.find(s => /estrategia/i.test(s.t));
  return <div className="ficha">
    <motion.header className="vHero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .5 }}>
      <motion.span className="vNum" initial={{ scale: .4, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>{w.grupo}</motion.span>
      <div className="vHeroTxt">
        <p className="vK">Grupo {w.grupo} · Trabajo final</p>
        <h2>{w.tema}</h2>
        <p className="vCase"><span>🏢</span>{w.caso}</p>
        {w.casoNota && <p className="vNote">{w.casoNota}</p>}
        <div className="vTeam">{w.integrantes.map((n, i) => <motion.div key={n} className="vMember" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 + i * .1 }}>
          <span className="vAv" style={{ background: AV[i % AV.length], color: i % 4 === 1 ? '#111827' : '#fff' }}>{initials(n)}</span><span className="vName">{n}</span></motion.div>)}</div>
      </div>
    </motion.header>

    {prob && <Section k="01 · El problema" t={prob.k || prob.t}>
      <div className="vCards">{(prob.b || []).map((x, i) => <motion.div key={x} className="vCard" {...rise} transition={{ delay: i * .08, duration: .45 }}><span className="vIdx">{i + 1}</span><p>{x}</p></motion.div>)}</div>
      {prob.ej && <div className="vCallout">💡 {prob.ej}</div>}
      {prob.nota && <p className="vSmall">{prob.nota}</p>}
    </Section>}

    {teo && <Section k="02 · Fundamento teórico" t={teo.k || teo.t} tone="soft">
      <div className="vTheory">{(teo.b || []).map(x => { const [a, d] = splitAuthor(x); return <div key={x} className="vTh">{a && <span className="vChip">{a}</span>}<p>{d}</p></div>; })}</div>
    </Section>}

    {dx && <Section k="03 · Diagnóstico" t={dx.k || dx.t}>
      <div className="vTools">{(dx.b || []).map((x, i) => <motion.div key={x} className="vTool" {...rise} transition={{ delay: i * .07, duration: .45 }}><span className="vIco">{icon(x)}</span><p>{x}</p></motion.div>)}</div>
      {dx.ej && <div className="vCallout">🧩 {dx.ej}</div>}
      {dx.nota && <p className="vSmall">{dx.nota}</p>}
    </Section>}

    {obj && <Section k="04 · Objetivo de la intervención" t={obj.k || obj.t} tone="dark">
      {obj.obj && <p className="vObj">“{obj.obj}”</p>}
      {obj.metas && <div className="vRings">{obj.metas.map(m => <Ring key={m[1]} value={m[0]} label={m[1]} />)}</div>}
      {!obj.metas && obj.b && <ul className="vChecks light">{obj.b.map(x => <li key={x}>{x}</li>)}</ul>}
      {obj.nota && <p className="vSmall light">{obj.nota}</p>}
    </Section>}

    {(plan || strat) && <Section k="05 · Plan de acción" t={(plan || strat).k || 'Estrategia'}>
      {strat && strat.b && <div className="vStrat">{strat.b.map(x => <span key={x}>{x}</span>)}</div>}
      {plan && <div className="vTimeline">{plan.plan.map((r, i) => <motion.div key={r[0] + i} className="vStep" {...rise} transition={{ delay: i * .1, duration: .45 }}>
        <span className="vDot">{i + 1}</span><b className="vWhen">{r[0]}</b><p>{r[1]}</p>{r[2] && r[2] !== '—' && <small>👤 {r[2]}</small>}</motion.div>)}</div>}
      {(plan || strat).nota && <p className="vSmall">{(plan || strat).nota}</p>}
    </Section>}

    {ind && <Section k="06 · Indicadores de éxito" t={ind.k || ind.t} tone="soft">
      {ind.ind ? <div className="vInd">{ind.ind.map((r, i) => { const meta = r[2], p = pct(meta), none = /no definida/i.test(meta); return <motion.div key={r[0]} className={'vI' + (none ? ' none' : '')} {...rise} transition={{ delay: i * .07, duration: .45 }}>
        <div className="vIh"><b>{r[0]}</b><span className="vMeta">{none ? 'Sin meta' : meta}</span></div>
        <div className="vBar">{p != null ? <motion.i initial={{ width: 0 }} whileInView={{ width: p + '%' }} viewport={{ once: true }} transition={{ duration: 1.1, ease: 'easeOut' }} /> : <i className={none ? 'dash' : 'full'} />}</div>
        <small>{r[1]}</small></motion.div>; })}</div>
        : <ul className="vChecks">{(ind.b || []).map(x => <li key={x}>{x}</li>)}</ul>}
      {ind.nota && <p className="vSmall">{ind.nota}</p>}
    </Section>}

    {fin && <Section k="07 · Cierre" t="Conclusiones y recomendaciones" tone="dark">
      <div className="vEnd">
        <div>{(fin.b || []).map(x => <p key={x} className="vQuote">{x}</p>)}</div>
        {fin.rec && <ul className="vChecks light">{fin.rec.map(x => <li key={x}>{x}</li>)}</ul>}
      </div>
    </Section>}
  </div>;
}

export function FinalWorks({ onClose }) {
  const [works, setWorks] = useState(null);
  const [err, setErr] = useState('');
  const [g, setG] = useState(null);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [notes, setNotes] = useState(false);
  const deck = useRef(null);
  useEffect(() => { admin.works().then(w => { setWorks(w); if (w.length) setG(w[0].grp); }).catch(x => { const m = errMsg(x); setErr(m === 'NET' ? 'No hay conexión con el servidor.' : m); }); }, []);
  const w = works && g ? (works.find(x => x.grp === g) || {}).data : null;
  const n = w ? w.slides.length + 1 : 0;
  const go = d => { if (!works || !works.length) return; const ks = works.map(x => x.grp); const j = ks.indexOf(g) + d; if (j >= 0 && j < ks.length) { setG(ks[j]); setNotes(false); const el = document.querySelector('.works'); if (el) el.scrollTo({ top: 0 }); } };
  const pick = k => { setG(k); setI(0); setNotes(false); const el = document.querySelector('.works'); if (el) el.scrollTo({ top: 0, behavior: 'smooth' }); };
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const k = e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } else if (e.key === 'Escape' && !document.fullscreenElement) onClose(); };
    addEventListener('keydown', k); return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); };
  });
  const full = () => { const el = document.querySelector('.works'); if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen || (() => { })).call(el); };
  const loaded = new Set((works || []).map(x => x.grp));

  return <motion.div className="works" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Trabajos finales">
    <div className="wkTop">
      <div><p className="modNum">Solo profesor · TEC-RH-06</p><h2>Trabajos finales</h2></div>
      <div className="row"><button onClick={full}>Pantalla completa</button><button className="dark" onClick={onClose}>Volver a la clase</button></div>
    </div>
    {err && <p className="gateErr" role="alert">{err}</p>}
    {!works && !err && <p className="mt">Cargando…</p>}
    {works && <>
      <div className="wkTabs" role="tablist">{Object.keys(TEMAS).map(Number).map(k => <button key={k} role="tab" aria-selected={g === k} className={(g === k ? 'on ' : '') + (loaded.has(k) ? '' : 'pend')} onClick={() => loaded.has(k) && pick(k)} disabled={!loaded.has(k)} title={TEMAS[k]}>
        Grupo {k}<small>{loaded.has(k) ? 'Listo' : 'Pendiente'}</small></button>)}</div>
      {!works.length && <p className="mt">Todavía no hay trabajos cargados.</p>}
      {w && <>
        <div className="wkView" ref={deck}><AnimatePresence mode="wait"><motion.div key={g} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .3 }}><Ficha w={w} /></motion.div></AnimatePresence></div>
        {w.revisar && <div className="wkNotes">
          <button onClick={() => setNotes(!notes)} aria-expanded={notes}>{notes ? '▾' : '▸'} Notas para revisar (no se proyectan)</button>
          {notes && <ul>{w.revisar.map(x => <li key={x}>{x}</li>)}</ul>}
          <p className="small">Resumen elaborado solo con lo que dice el trabajo{w.archivo ? ` (${w.archivo})` : ''}. Revísalo antes de calificar.</p>
        </div>}
      </>}
    </>}
  </motion.div>;
}
