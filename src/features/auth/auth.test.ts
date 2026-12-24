import { describe, expect, it } from 'vitest';
import {
  SESSION_KEY,
  USERS_KEY,
  clearSession,
  loginUser,
  readSession,
  readUsers,
  registerUser,
  safePath,
  validateLogin,
  validateRegister,
  writeSession,
} from './auth';

const validRegister = { name: 'Rina Wijaya', email: 'Rina@Example.com', password: 'rahasia123', confirm: 'rahasia123' };

describe('validasi register', () => {
  it('menandai semua field kosong', () => {
    const errors = validateRegister({ name: '', email: '', password: '', confirm: '' });
    expect(errors).toEqual({
      name: 'Nama wajib diisi.',
      email: 'Email wajib diisi.',
      password: 'Kata sandi wajib diisi.',
      confirm: 'Konfirmasi kata sandi wajib diisi.',
    });
  });

  it('menolak nama pendek, email salah, sandi pendek, dan konfirmasi tidak cocok', () => {
    const errors = validateRegister({ name: 'A', email: 'bukan-email', password: '1234567', confirm: 'berbeda' });
    expect(errors.name).toBe('Nama minimal 2 karakter.');
    expect(errors.email).toBe('Format email tidak valid.');
    expect(errors.password).toBe('Kata sandi minimal 8 karakter.');
    expect(errors.confirm).toBe('Konfirmasi kata sandi tidak cocok.');
  });

  it('lolos untuk data yang valid', () => {
    expect(validateRegister(validRegister)).toEqual({});
  });
});

describe('validasi login', () => {
  it('menolak email kosong/salah format dan sandi kosong', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email wajib diisi.',
      password: 'Kata sandi wajib diisi.',
    });
    expect(validateLogin({ email: 'salah', password: 'x' }).email).toBe('Format email tidak valid.');
  });

  it('lolos untuk email valid dan sandi terisi', () => {
    expect(validateLogin({ email: 'a@b.co', password: 'x' })).toEqual({});
  });
});

describe('akun tersimpan lokal', () => {
  it('mendaftarkan akun baru dan menormalkan email', () => {
    const result = registerUser(validRegister);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.user).toEqual({ id: expect.any(String), name: 'Rina Wijaya', email: 'rina@example.com' });
    expect(result.user).not.toHaveProperty('password');

    const stored = JSON.parse(localStorage.getItem(USERS_KEY)!);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ name: 'Rina Wijaya', email: 'rina@example.com', password: 'rahasia123' });
  });

  it('menolak email yang sudah terdaftar tanpa peduli huruf besar/kecil', () => {
    registerUser(validRegister);
    const duplicate = registerUser({ ...validRegister, email: 'RINA@example.com' });
    expect(duplicate).toEqual({ ok: false, errors: { email: 'Email sudah terdaftar. Silakan masuk.' } });
    expect(readUsers()).toHaveLength(1);
  });

  it('menolak pendaftaran tidak valid tanpa menyimpan apa pun', () => {
    const result = registerUser({ ...validRegister, password: 'pendek', confirm: 'pendek' });
    expect(result.ok).toBe(false);
    expect(readUsers()).toEqual([]);
    expect(localStorage.getItem(USERS_KEY)).toBeNull();
  });

  it('login berhasil dengan kredensial benar', () => {
    registerUser(validRegister);
    const result = loginUser({ email: '  rina@example.com ', password: 'rahasia123' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.user.email).toBe('rina@example.com');
  });

  it('login gagal dengan pesan umum untuk sandi salah maupun email tidak terdaftar', () => {
    registerUser(validRegister);
    expect(loginUser({ email: 'rina@example.com', password: 'salah12345' })).toEqual({
      ok: false,
      errors: { form: 'Email atau kata sandi salah.' },
    });
    expect(loginUser({ email: 'tidak@ada.com', password: 'rahasia123' })).toEqual({
      ok: false,
      errors: { form: 'Email atau kata sandi salah.' },
    });
  });

  it('mengabaikan data pengguna yang rusak di localStorage', () => {
    localStorage.setItem(USERS_KEY, '{rusak');
    expect(readUsers()).toEqual([]);
    expect(loginUser({ email: 'a@b.co', password: 'x' }).ok).toBe(false);
  });
});

describe('sesi login di sessionStorage', () => {
  const user = { id: 'u1', name: 'Rina', email: 'rina@example.com' };

  it('menyimpan, membaca, dan menghapus sesi', () => {
    expect(readSession()).toBeNull();
    writeSession(user);
    expect(sessionStorage.getItem(SESSION_KEY)).toContain('rina@example.com');
    expect(readSession()).toEqual(user);
    clearSession();
    expect(readSession()).toBeNull();
  });

  it('menganggap sesi rusak sebagai belum login', () => {
    sessionStorage.setItem(SESSION_KEY, '{"id":1}');
    expect(readSession()).toBeNull();
  });
});

describe('safePath', () => {
  it('hanya mengizinkan jalur internal', () => {
    expect(safePath('/checkout')).toBe('/checkout');
    expect(safePath('/product/frame-1?x=1')).toBe('/product/frame-1?x=1');
    expect(safePath('https://jahat.example')).toBe('/');
    expect(safePath('//jahat.example')).toBe('/');
    expect(safePath(undefined)).toBe('/');
    expect(safePath(123)).toBe('/');
  });
});
