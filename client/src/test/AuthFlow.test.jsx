import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { normalizeApiBase, resolveApiBase, resolveApiUrl } from '../lib/api';

function renderAt(route = '/') {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

describe('Mobile-First Interactive UI & Auth Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders landing page preview tabs and switches to clearly labelled sample mandi rows', async () => {
    renderAt('/');
    expect(screen.getByText(/Your Trusted Digital Krishi Companion/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mandi Bhav/i }));
    expect(await screen.findByText(/SAMPLE DATA/i)).toBeInTheDocument();
    expect(screen.getByText(/Lasalgaon, Nashik/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Wheat' }));
    expect(screen.getByText(/Sehore Mandi/i)).toBeInTheDocument();
    expect(screen.queryByText(/Lasalgaon, Nashik/i)).not.toBeInTheDocument();
  });

  it('toggles Hindi labels across navigation and content', () => {
    renderAt('/');
    const toggleBtn = screen.getByRole('button', { name: /Toggle language/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText(/आपका भरोसेमंद डिजिटल कृषि साथी/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /लॉग इन करें/i }).length).toBeGreaterThan(0);
  });

  it('shows live identifier validation on register page', async () => {
    renderAt('/auth?mode=register');

    const idInput = screen.getByLabelText(/Mobile Number or Email/i);
    fireEvent.change(idInput, { target: { value: '+91 9876543210' } });
    expect(await screen.findByText(/Valid 10-digit Mobile/i)).toBeInTheDocument();

    fireEvent.change(idInput, { target: { value: 'kisan@example.com' } });
    expect(await screen.findByText(/Valid Email/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated /dashboard access to login', async () => {
    renderAt('/dashboard');
    await waitFor(() => {
      expect(screen.getByText(/Sign In to KrishiMitra/i)).toBeInTheDocument();
    });
  });

  it('keeps the saved session and offers a retry when the API is temporarily unavailable', async () => {
    localStorage.setItem('krishimitra_token', 'saved-jwt');
    const fetchMock = vi.fn(async () => ({
      ok: false,
      status: 503,
      json: async () => ({ error: { message: 'Temporarily unavailable' } })
    }));
    vi.stubGlobal('fetch', fetchMock);

    renderAt('/dashboard');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Your saved sign-in is still here/i
    );
    expect(localStorage.getItem('krishimitra_token')).toBe('saved-jwt');

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(localStorage.getItem('krishimitra_token')).toBe('saved-jwt');
  });

  it('shows clean farmer dashboard without developer slice badges and supports bottom sheets', async () => {
    localStorage.setItem('krishimitra_token', 'fake-jwt');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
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
        if (url.endsWith('/farmer/profile')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              data: { profile: null, isComplete: false, preferredLanguage: 'en' }
            })
          };
        }
        return { ok: false, status: 404, json: async () => ({ error: {} }) };
      })
    );

    renderAt('/dashboard');

    expect(await screen.findByText(/Namaste, Ramesh/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select Crop & District/i })).toBeInTheDocument();
    expect(screen.queryByText(/Verify My Role Access/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Slices 1 & 2/i)).not.toBeInTheDocument();

    // Open Account sheet from header avatar button
    fireEvent.click(screen.getAllByRole('button', { name: /Account/i })[0]);
    expect(await screen.findByText('9876543210')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign Out/i })).toBeInTheDocument();
  });

  it('opens More Services sheet with all live routes (no Coming soon badges)', async () => {
    localStorage.setItem('krishimitra_token', 'fake-jwt');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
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
        return { ok: true, status: 200, json: async () => ({ data: { prices: [], questions: [], profile: null, isComplete: false } }) };
      })
    );

    renderAt('/dashboard');
    expect(await screen.findByText(/Namaste, Ramesh/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /More/i }));
    expect(await screen.findByRole('dialog', { name: /All Services/i })).toBeInTheDocument();
    expect(screen.queryByText(/Coming soon/i)).not.toBeInTheDocument();
  });

  it('resolves API URLs cleanly across localhost, Vercel, and explicit env overrides', () => {
    expect(resolveApiBase('', 'localhost')).toBe('/api/v1');
    expect(resolveApiBase('', 'krishimitra-eosin.vercel.app')).toBe(
      'https://krishimitra-mpi9.onrender.com/api/v1'
    );
    expect(normalizeApiBase('https://krishimitra-mpi9.onrender.com/')).toBe(
      'https://krishimitra-mpi9.onrender.com/api/v1'
    );
    expect(
      resolveApiUrl('/api/v1/uploads/crop-images/123', 'https://krishimitra-mpi9.onrender.com/api/v1')
    ).toBe('https://krishimitra-mpi9.onrender.com/api/v1/uploads/crop-images/123');
    expect(
      resolveApiUrl('/api/v1/uploads/crop-images/123', '/api/v1')
    ).toBe('/api/v1/uploads/crop-images/123');
  });
});
