import { sb } from './live.js';

// Todo pasa por funciones (RPC) en Supabase: las tablas están cerradas al público.
const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };

const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
const ss = {
  get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { } }
};

export const emptyProgress = () => ({ visited: {}, done: {}, pts: {} });

export const errMsg = e => {
  const m = String((e && (e.message || e.error)) || e || '');
  if (/CEDULA_INVALIDA/.test(m)) return 'Revisa la cédula: escribe solo números (9 dígitos; DIMEX 11 o 12).';
  if (/NOMBRE_INVALIDO/.test(m)) return 'Escribe tu nombre completo: nombre y apellidos.';
  if (/SIN_CONSENTIMIENTO/.test(m)) return 'Debes aceptar el uso de tus datos para continuar.';
  if (/NOMBRE_NO_COINCIDE/.test(m)) return 'Esa cédula ya está registrada con otro nombre. Escríbelo igual que la primera vez o consulta al profesor.';
  if (/CUPO_LLENO/.test(m)) return 'Se alcanzó el máximo de registros. Avisa al profesor.';
  if (/CLAVE_INCORRECTA/.test(m)) return 'Clave incorrecta.';
  if (/BLOQUEADO/.test(m)) return 'Demasiados intentos fallidos. Espera 10 minutos.';
  if (/SIN_ADMIN/.test(m)) return 'Aún no se ha creado la clave del profesor.';
  if (/CLAVE_CORTA/.test(m)) return 'La clave debe tener al menos 8 caracteres.';
  if (/YA_EXISTE/.test(m)) return 'La clave del profesor ya fue creada.';
  if (/fetch|network|Failed|Load failed|timeout/i.test(m)) return 'NET';
  return 'Ocurrió un error. Intenta de nuevo.';
};

export const student = {
  saved: () => ls.get('do-student', null),
  async login(cedula, name, consent) {
    const d = await rpc('do_student_login', { p_cedula: cedula, p_name: name, p_consent: consent });
    const r = d && d[0]; if (!r) throw new Error('SIN_RESPUESTA');
    const c = String(cedula).replace(/\D/g, '');
    const s = { token: r.token, name: r.full_name, ced: '•••' + c.slice(-4) };
    ls.set('do-student', s);
    return { ...s, progress: r.progress || emptyProgress() };
  },
  offline(name) { const s = { token: null, name: name || 'Invitado', ced: '', offline: true }; ls.set('do-student', s); return s; },
  async resume(token) { return rpc('do_student_get', { p_token: token }); },
  save: (token, progress) => rpc('do_student_save', { p_token: token, p_progress: progress }),
  logout() { ls.set('do-student', null); ls.set('do-progress', null); },
  localProgress: () => ls.get('do-progress', emptyProgress()),
  setLocalProgress: p => ls.set('do-progress', p)
};

const call = async (fn, args) => { const r = await rpc(fn, args); if (!r || !r.ok) throw new Error((r && r.error) || 'ERROR'); return r; };
export const admin = {
  pin: () => ss.get('do-admin'),
  setPin: p => ss.set('do-admin', p),
  exists: () => rpc('do_admin_exists', {}),
  async setup(pin) { await rpc('do_admin_setup', { p_pin: pin }); ss.set('do-admin', pin); },
  async login(pin) { const r = await call('do_admin_students', { p_pin: pin }); ss.set('do-admin', pin); return r.students; },
  async students() { return (await call('do_admin_students', { p_pin: ss.get('do-admin') })).students; },
  del: id => call('do_admin_delete_student', { p_pin: ss.get('do-admin'), p_id: id }),
  async change(newPin) { await call('do_admin_change_pin', { p_pin: ss.get('do-admin'), p_new: newPin }); ss.set('do-admin', newPin); },
  async works() { return (await call('do_admin_works', { p_pin: ss.get('do-admin') })).works; },
  logout: () => ss.set('do-admin', null)
};

// Interruptor del Reto del Millón: solo el profesor lo abre o lo cierra.
export const game = {
  async status() { const r = await rpc('do_game_status', {}); return !!(r && r.millon); },
  async set(open) { const r = await call('do_admin_set_game', { p_pin: ss.get('do-admin'), p_open: open }); return !!r.millon; }
};
