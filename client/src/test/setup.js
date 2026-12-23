import '@testing-library/jest-dom';
import { JSDOM } from 'jsdom';

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: new JSDOM('', { url: 'http://localhost:5173' }).window.localStorage
});
