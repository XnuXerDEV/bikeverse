// Simulasi akun: akun tersimpan di localStorage, sesi login di sessionStorage.
// Kata sandi disimpan apa adanya karena ini hanya demo — jangan dipakai di produksi.
export type User = { id: string; name: string; email: string };
type StoredUser = User & { password: string };

export type FieldErrors = Record<string, string>;
export type AuthResult = { ok: true; user: User } | { ok: false; errors: FieldErrors };

export const USERS_KEY = 'bikeverse:users:v1';
export const SESSION_KEY = 'bikeverse:session:v1';
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RegisterInput = { name: string; email: string; password: string; confirm: string };
export type LoginInput = { email: string; password: string };

export function validateRegister(values: RegisterInput): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Nama wajib diisi.';
  else if (name.length < 2) errors.name = 'Nama minimal 2 karakter.';

  const email = values.email.trim();
  if (!email) errors.email = 'Email wajib diisi.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid.';

  if (!values.password) errors.password = 'Kata sandi wajib diisi.';
  else if (values.password.length < 8) errors.password = 'Kata sandi minimal 8 karakter.';

  if (!values.confirm) errors.confirm = 'Konfirmasi kata sandi wajib diisi.';
  else if (values.confirm !== values.password) errors.confirm = 'Konfirmasi kata sandi tidak cocok.';

  return errors;
}

export function validateLogin(values: LoginInput): FieldErrors {
  const errors: FieldErrors = {};
  const email = values.email.trim();
  if (!email) errors.email = 'Email wajib diisi.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid.';
  if (!values.password) errors.password = 'Kata sandi wajib diisi.';
  return errors;
}

function readJson(storage: Storage, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Penyimpanan penuh atau diblokir: abaikan, data tetap ada di memori.
  }
}

function removeKey(storage: Storage, key: string) {
  try {
    storage.removeItem(key);
  } catch {
    // abaikan
  }
}

export function readUsers(storage: Storage = localStorage): StoredUser[] {
  const data = readJson(storage, USERS_KEY);
  if (!Array.isArray(data)) return [];
  return data.filter(
    (u): u is StoredUser =>
      !!u &&
      typeof u === 'object' &&
      typeof (u as StoredUser).id === 'string' &&
      typeof (u as StoredUser).name === 'string' &&
      typeof (u as StoredUser).email === 'string' &&
      typeof (u as StoredUser).password === 'string',
  );
}

const publicUser = ({ id, name, email }: StoredUser): User => ({ id, name, email });

function newUserId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function registerUser(input: RegisterInput, storage: Storage = localStorage): AuthResult {
  const errors = validateRegister(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const users = readUsers(storage);
  if (users.some((u) => u.email === email)) {
    return { ok: false, errors: { email: 'Email sudah terdaftar. Silakan masuk.' } };
  }

  const user: StoredUser = { id: newUserId(), name, email, password: input.password };
  writeJson(storage, USERS_KEY, [...users, user]);
  return { ok: true, user: publicUser(user) };
}

export function loginUser(input: LoginInput, storage: Storage = localStorage): AuthResult {
  const errors = validateLogin(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const email = input.email.trim().toLowerCase();
  const found = readUsers(storage).find((u) => u.email === email && u.password === input.password);
  if (!found) return { ok: false, errors: { form: 'Email atau kata sandi salah.' } };
  return { ok: true, user: publicUser(found) };
}

export function readSession(storage: Storage = sessionStorage): User | null {
  const data = readJson(storage, SESSION_KEY) as Partial<User> | null;
  if (!data || typeof data.id !== 'string' || typeof data.name !== 'string' || typeof data.email !== 'string') {
    return null;
  }
  return { id: data.id, name: data.name, email: data.email };
}

export function writeSession(user: User, storage: Storage = sessionStorage) {
  writeJson(storage, SESSION_KEY, user);
}

export function clearSession(storage: Storage = sessionStorage) {
  removeKey(storage, SESSION_KEY);
}

/** Hanya izinkan tujuan redirect internal (diawali satu garis miring). */
export function safePath(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}
