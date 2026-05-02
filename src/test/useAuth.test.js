import { vi, describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../services/api.js', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

import { useAuth } from '../hooks/useAuth.js';
import { authService } from '../services/api.js';

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('useAuth', () => {
  it('isAuthenticated es false sin sesión guardada', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('isAuthenticated es true si hay usuario en localStorage', () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Juan' }));
    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.name).toBe('Juan');
  });

  it('login guarda tokens y usuario en localStorage', async () => {
    authService.login.mockResolvedValueOnce({
      accessToken: 'acc',
      refreshToken: 'ref',
      user: { name: 'Ana' },
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('ana@x.com', '123');
    });

    expect(localStorage.getItem('accessToken')).toBe('acc');
    expect(localStorage.getItem('refreshToken')).toBe('ref');
    expect(result.current.user).toEqual({ name: 'Ana' });
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('login establece error cuando falla', async () => {
    authService.login.mockRejectedValueOnce({
      response: { data: { message: 'Credenciales incorrectas' } },
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('x@x.com', 'mal').catch(() => {});
    });

    expect(result.current.error).toBe('Credenciales incorrectas');
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('register guarda sesión correctamente', async () => {
    authService.register.mockResolvedValueOnce({
      accessToken: 'acc2',
      refreshToken: 'ref2',
      user: { name: 'Luis' },
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.register('Luis', 'luis@x.com', 'pass');
    });

    expect(result.current.user).toEqual({ name: 'Luis' });
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('logout limpia el localStorage y el estado', async () => {
    localStorage.setItem('accessToken', 'acc');
    localStorage.setItem('refreshToken', 'ref');
    localStorage.setItem('user', JSON.stringify({ name: 'Pedro' }));
    authService.logout.mockResolvedValueOnce({});

    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('clearError limpia el error', async () => {
    authService.login.mockRejectedValueOnce({ response: { data: { message: 'Error' } } });
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('x@x.com', 'mal').catch(() => {});
    });
    expect(result.current.error).toBe('Error');

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it('evento auth:logout limpia la sesión', async () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Rosa' }));
    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      window.dispatchEvent(new Event('auth:logout'));
    });

    expect(result.current.isAuthenticated).toBe(false);
  });
});
