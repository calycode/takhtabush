/**
 * Theme and skin preferences shared by the docs shell and the landing page.
 *
 * The skin values match the web app's `takhtabush:ui-style` entry, so the two
 * surfaces speak the same language even though they live on different origins.
 */

export type Skin = 'standard' | 'pixel';

const THEME_KEY = 'takhtabush-docs-theme';
const SKIN_KEY = 'takhtabush:ui-style';

function read(key: string): string | null {
   try {
      return localStorage.getItem(key);
   } catch {
      return null;
   }
}

function write(key: string, value: string): void {
   try {
      localStorage.setItem(key, value);
   } catch {
      /* storage unavailable — the choice stays for this page view only */
   }
}

export function applyTheme(theme: string): void {
   document.documentElement.dataset.theme = theme;
   document.querySelectorAll<HTMLElement>('[data-theme-icon]').forEach((el) => {
      el.textContent = theme === 'light' ? '☀' : '☾';
   });
   document.querySelectorAll<HTMLElement>('[data-theme-value]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.themeValue === theme ? 'true' : 'false');
   });
}

export function initTheme(): void {
   applyTheme(read(THEME_KEY) === 'light' ? 'light' : 'dark');

   document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
         const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
         applyTheme(next);
         write(THEME_KEY, next);
      });
   });

   document.querySelectorAll<HTMLElement>('[data-theme-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
         const next = btn.dataset.themeValue === 'light' ? 'light' : 'dark';
         applyTheme(next);
         write(THEME_KEY, next);
      });
   });
}

export function readSkin(): Skin {
   return read(SKIN_KEY) === 'pixel' ? 'pixel' : 'standard';
}

export function applySkin(skin: Skin): void {
   document.documentElement.dataset.ui = skin;
   document.querySelectorAll<HTMLElement>('[data-skin-value]').forEach((btn) => {
      const active = btn.dataset.skinValue === skin;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
   });
   document.querySelectorAll<HTMLElement>('[data-skin-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', skin === 'pixel' ? 'true' : 'false');
   });
}

export function setSkin(skin: Skin): void {
   applySkin(skin);
   write(SKIN_KEY, skin);
}

/** Smoke-free boot: honour the stored skin and wire every toggle on the page. */
export function initSkin(): void {
   applySkin(readSkin());

   document.querySelectorAll<HTMLElement>('[data-skin-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
         const value = btn.dataset.skinValue === 'pixel' ? 'pixel' : 'standard';
         if (value !== readSkin()) setSkin(value);
      });
   });

   document.querySelectorAll<HTMLElement>('[data-skin-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
         setSkin(readSkin() === 'pixel' ? 'standard' : 'pixel');
      });
   });
}
