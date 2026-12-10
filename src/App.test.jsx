import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  afterEach, beforeEach, describe, it, expect, vi,
} from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// The animation needs an actual canvas, which jsdom does not provide.
vi.mock('react-dark-mode-toggle', () => ({
  default: () => null,
}));

// Scroll animations require IntersectionObserver, which jsdom does not provide.
vi.mock("react-awesome-reveal", () => ({
  Fade: ({ children }) => children,
}));

describe('Portfolio', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const path = new URL(url, 'http://localhost').pathname;
      if (!path.startsWith('/profile/')) throw new Error('Unexpected request: ' + path);
      const text = await readFile(resolve('public', '.' + path), 'utf8');
      return { json: async () => JSON.parse(text) };
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('introduces Michael and opens his projects from the home page', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Michael Stringer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'View my work' }));
    for (const project of ['Amorela Coffee', 'PixelChef', 'Esthi']) {
      expect(await screen.findByRole('heading', { name: project })).toBeInTheDocument();
    }
  });

  it('loads education directly and lists both degrees', async () => {
    window.history.replaceState({}, '', '/education');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'B.S. in Computer Science' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Associate in Science, Network Engineering' })).toBeInTheDocument();
  });
});
