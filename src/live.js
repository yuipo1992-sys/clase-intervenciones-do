import { createClient } from '@supabase/supabase-js';

// La clave publicable de Supabase es pública por diseño: las tablas están cerradas
// y solo se accede mediante funciones (RPC) que validan el PIN docente.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://xtrlvcjmwquaigtoeiqb.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_UkWt2Yivant83pPlMODVkg_hFNeXUFF';

export const sb = createClient(URL, KEY, { auth: { persistSession: false } });

const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
export const store = { get, set };

export function deviceId() {
  let d = get('do-device', null);
  if (!d) { d = 'dev-' + Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(16).padStart(2, '0')).join(''); set('do-device', d); }
  return d;
}

const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };

export const live = {
  create: pin => rpc('do_create_session', { p_pin: pin }),
  setQ: (code, pin, q, open) => rpc('do_set_question', { p_code: code, p_pin: pin, p_q: q, p_open: open }),
  state: async code => { const d = await rpc('do_state', { p_code: code }); return d && d[0] ? d[0] : null; },
  answer: (code, q, choice, team) => rpc('do_answer', { p_code: code, p_q: q, p_choice: choice, p_team: team || '', p_device: deviceId() }),
  results: async (code, q) => { const d = await rpc('do_results', { p_code: code, p_q: q }); return d || []; },
  exit: (code, team, body) => rpc('do_submit_exit', { p_code: code, p_team: team || '', p_body: body, p_device: deviceId() }),
  exits: (code, pin) => rpc('do_list_exits', { p_code: code, p_pin: pin })
};

export const joinUrl = code => `${location.origin}${location.pathname}?sala=${encodeURIComponent(code)}`;
