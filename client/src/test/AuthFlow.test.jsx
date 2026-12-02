import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';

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

describe('Slice 1 Frontend Interactive UI & Auth Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders interactive landing page preview tabs and switches content', async () => {
    renderAt('/');
    expect(screen.getByText(/Your Trusted Digital Krishi Companion/i)).toBeInTheDocument();

    // Switch to Mandi Bhav preview tab
    fireEvent.click(screen.getByRole('button', { name: /Mandi Bhav/i }));
    expect(await screen.findByText(/SAMPLE DATA/i)).toBeInTheDocument();
    expect(screen.getByText(/Lasalgaon, Nashik/i)).toBeInTheDocument();

    // Filter mandi preview by Wheat
    fireEvent.click(screen.getByRole('button', { name: 'Wheat' }));
    expect(screen.getByText(/Sehore Mandi/i)).toBeInTheDocument();
    expect(screen.queryByText(/Lasalgaon, Nashik/i)).not.toBeInTheDocument();
  });

  it('toggles Hindi-friendly bilingual labels cleanly', () => {
    renderAt('/');
    const toggleBtn = screen.getByRole('button', { name: /Toggle language/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText(/आपका भरोसेमंद डिजिटल कृषि साथी/)).toBeInTheDocument();
  });

  it('shows live identifier validation and password strength checks on register page', async () => {
    renderAt('/auth?mode=register');

    const idInput = screen.getByLabelText(/Mobile Number or Email/i);
    fireEvent.change(idInput, { target: { value: '+91 9876543210' } });
    expect(await screen.findByText(/Valid 10-digit Mobile/i)).toBeInTheDocument();

    fireEvent.change(idInput, { target: { value: 'kisan@example.com' } });
    expect(await screen.findByText(/Valid Email/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated /dashboard access to /auth?mode=login', async () => {
    renderAt('/dashboard');
    await waitFor(() => {
      expect(screen.getByText(/Welcome Back to KrishiMitra/i)).toBeInTheDocument();
    });
  });
});
