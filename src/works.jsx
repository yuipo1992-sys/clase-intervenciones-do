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

function Slide({ w, s, i }) {
  if (i === 0) return <div className="sl slCover">
    <p className="slTag">Trabajo final · TEC-RH-06 · Grupo {w.grupo}</p>
    <h2 className="slBig">{w.tema}</h2>
    <p className="slCase">Caso: <b>{w.caso}</b></p>
    {w.casoNota && <p className="slMini">{w.casoNota}</p>}
    <div className="slTeam"><p className="slK">Integrantes</p>{w.integrantes.map(n => <span key={n}>{n}</span>)}</div>
  </div>;
  return <div className="sl">
    <p className="slTag">Grupo {w.grupo} · {s.k}</p>
    <h2 className="slH">{s.t}</h2>
    <div className="slBody">
      {s.obj && <p className="slObj">{s.obj}</p>}
      {s.metas && <div className="slMetas">{s.metas.map(m => <div key={m[1]}><b>{m[0]}</b><span>{m[1]}</span></div>)}</div>}
      {s.b && <ul className="slList">{s.b.map(x => <li key={x}>{x}</li>)}</ul>}
      {s.plan && <table className="slTable"><tbody>{s.plan.map(r => <tr key={r[0] + r[1]}><th>{r[0]}</th><td>{r[1]}</td><td className="slWho">{r[2]}</td></tr>)}</tbody></table>}
      {s.ind && <table className="slTable"><thead><tr>{(s.indH || ['Indicador', 'Cálculo', 'Meta']).map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{s.ind.map(r => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td className="slMeta">{r[2]}</td></tr>)}</tbody></table>}
      {s.rec && <><p className="slK">Recomendaciones</p><ul className="slList two">{s.rec.map(x => <li key={x}>{x}</li>)}</ul></>}
      {s.ej && <p className="slEj">{s.ej}</p>}
      {s.nota && <p className="slMini">{s.nota}</p>}
    </div>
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
  const go = d => { if (!w) return; const j = Math.max(0, Math.min(n - 1, i + d)); if (j !== i) { setDir(d); setI(j); } };
  const pick = k => { setG(k); setI(0); setNotes(false); };
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const k = e => { if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); } else if (e.key === 'Escape' && !document.fullscreenElement) onClose(); };
    addEventListener('keydown', k); return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); };
  });
  const full = () => { const el = deck.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen || (() => { })).call(el); };
  const loaded = new Set((works || []).map(x => x.grp));

  return <motion.div className="works" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Trabajos finales">
    <div className="wkTop">
      <div><p className="modNum">Solo profesor · TEC-RH-06</p><h2>Trabajos finales</h2></div>
      <button className="dark" onClick={onClose}>Volver a la clase</button>
    </div>
    {err && <p className="gateErr" role="alert">{err}</p>}
    {!works && !err && <p className="mt">Cargando…</p>}
    {works && <>
      <div className="wkTabs" role="tablist">{Object.keys(TEMAS).map(Number).map(k => <button key={k} role="tab" aria-selected={g === k} className={(g === k ? 'on ' : '') + (loaded.has(k) ? '' : 'pend')} onClick={() => loaded.has(k) && pick(k)} disabled={!loaded.has(k)} title={TEMAS[k]}>
        Grupo {k}<small>{loaded.has(k) ? 'Listo' : 'Pendiente'}</small></button>)}</div>
      {!works.length && <p className="mt">Todavía no hay trabajos cargados.</p>}
      {w && <>
        <div className="wkDeck" ref={deck}>
          <div className="wkStage" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); if (e.target.closest('button,a')) return; go(e.clientX - r.left > r.width * .35 ? 1 : -1); }}>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={g + '-' + i} className="wkSlide" custom={dir}
                initial={{ opacity: 0, x: dir * 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -60 }} transition={{ duration: .28 }}
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.2} onDragEnd={(e, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1); }}>
                <Slide w={w} s={w.slides[i - 1]} i={i} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="wkNav">
            <button onClick={() => go(-1)} disabled={i === 0} aria-label="Diapositiva anterior">←</button>
            <div className="wkDots">{Array.from({ length: n }).map((_, k) => <i key={k} className={k === i ? 'on' : ''} onClick={() => { setDir(k > i ? 1 : -1); setI(k); }} />)}</div>
            <span className="wkCount">{i + 1} / {n}</span>
            <button onClick={() => go(1)} disabled={i === n - 1} aria-label="Diapositiva siguiente">→</button>
            <button onClick={full} className="wkFull">Pantalla completa</button>
          </div>
        </div>
        {w.revisar && <div className="wkNotes">
          <button onClick={() => setNotes(!notes)} aria-expanded={notes}>{notes ? '▾' : '▸'} Notas para revisar (no se proyectan)</button>
          {notes && <ul>{w.revisar.map(x => <li key={x}>{x}</li>)}</ul>}
          <p className="small">Resumen elaborado solo con lo que dice el trabajo{w.archivo ? ` (${w.archivo})` : ''}. Revísalo antes de calificar.</p>
        </div>}
      </>}
    </>}
  </motion.div>;
}
