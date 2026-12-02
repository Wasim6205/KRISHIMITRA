import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';

describe('Slice 2 Interactive Farmer Crop & District Profile UI', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('loads, edits, saves, and validates Crop & District Profile for signed-in farmer', async () => {
    localStorage.setItem('krishimitra_token', 'fake-jwt');

    const fetchMock = vi.fn(async (url, opts) => {
      if (url.endsWith('/auth/me')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: {
              user: {
                id: 'u1',
                name: 'Ramesh',
                identifier: '9876543210',
                role: 'farmer',
                preferredLanguage: 'en'
              }
            }
          })
        };
      }
      if (url.endsWith('/farmer/profile') && (!opts || opts.method === 'GET')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: { profile: null, isComplete: false, preferredLanguage: 'en' }
          })
        };
      }
      if (url.endsWith('/farmer/profile') && opts?.method === 'PATCH') {
        const body = JSON.parse(opts.body);
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: {
              profile: { id: 'p1', userId: 'u1', ...body },
              isComplete: true,
              preferredLanguage: body.preferredLanguage
            }
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({ error: { message: 'Not found' } }) };
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <LanguageProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/profile']}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>
    );

    expect(await screen.findByText(/My Crop & District Profile/i)).toBeInTheDocument();

    // Try saving before picking district/crops -> shows validation errors
    fireEvent.click(screen.getByRole('button', { name: /Save Crop & District Profile/i }));
    expect(await screen.findByText(/Select or enter your district/i)).toBeInTheDocument();
    expect(screen.getByText(/Select at least 1 crop/i)).toBeInTheDocument();

    // Pick quick district Sehore and crop Wheat + custom crop Turmeric
    fireEvent.click(screen.getByRole('button', { name: 'Sehore' }));
    fireEvent.click(screen.getByRole('button', { name: /Wheat/i }));
    fireEvent.change(screen.getByPlaceholderText(/Add another crop/i), {
      target: { value: 'Turmeric' }
    });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    // Save profile
    fireEvent.click(screen.getByRole('button', { name: /Save Crop & District Profile/i }));
    expect(
      await screen.findByText(/Your crop and district profile has been saved!/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      const patchCall = fetchMock.mock.calls.find(
        ([u, o]) => u.endsWith('/farmer/profile') && o?.method === 'PATCH'
      );
      expect(patchCall).toBeTruthy();
      const sentBody = JSON.parse(patchCall[1].body);
      expect(sentBody.district).toBe('Sehore');
      expect(sentBody.crops).toEqual(['Wheat', 'Turmeric']);
    });
  });
});
