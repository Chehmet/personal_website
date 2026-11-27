import { config } from './config.js';
import { t } from './ui.js';

const siteKey = config.captchaSiteKey?.trim();
const widgetSelector = '[data-captcha-widget]';
const widgets = new WeakMap();
let loading;
export const captchaConfigured = Boolean(siteKey);

export function captchaField(required = true) {
  if (!required || !siteKey) return '';
  return `<div class="captcha-field"><div data-captcha-widget></div>
    <p class="notice" data-captcha-status role="status" hidden></p></div>`;
}

function status(widget, message) {
  const feedback = widget.parentElement?.querySelector('[data-captcha-status]');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.hidden = !message;
}

function loadCaptcha() {
  if (window.hcaptcha?.render) return Promise.resolve(window.hcaptcha);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const ready = 'siraHCaptchaReady';
      const finish = error => {
        clearTimeout(timeout);
        delete window[ready];
        if (error) {
          script.remove();
          reject(error);
        } else resolve(window.hcaptcha);
      };
      window[ready] = () => finish(window.hcaptcha?.render ? undefined : new Error('hCaptcha unavailable'));
      script.async = true;
      script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=' + ready;
      const timeout = setTimeout(() => finish(new Error('hCaptcha load timed out')), 12000);
      script.onerror = () => finish(new Error('hCaptcha failed to load'));
      document.head.append(script);
    }).catch(error => {
      loading = undefined;
      throw error;
    });
  }
  return loading;
}

export function mountCaptcha(root) {
  const widget = root.querySelector(widgetSelector);
  if (!widget || widgets.has(widget)) return;
  widgets.set(widget, null);
  loadCaptcha().then(api => {
    if (!widget.isConnected || !widgets.has(widget)) return;
    const id = api.render(widget, {
      sitekey: siteKey,
      theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
      size: 'compact',
      callback: () => status(widget, ''),
      'expired-callback': () => status(widget, t('Проверка истекла. Пройди её ещё раз.', 'Verification expired. Complete it again.')),
      'error-callback': () => status(widget, t('Проверка hCaptcha не загрузилась. Обнови страницу.', 'hCaptcha could not load. Refresh the page.'))
    });
    widgets.set(widget, { api, id });
  }).catch(() => {
    if (!widget.isConnected || !widgets.has(widget)) return;
    widgets.delete(widget);
    status(widget, t('Проверка hCaptcha не загрузилась. Обнови страницу.', 'hCaptcha could not load. Refresh the page.'));
  });
}

export function disposeCaptcha(root) {
  const widget = root.querySelector(widgetSelector);
  if (!widget) return;
  const entry = widgets.get(widget);
  widgets.delete(widget);
  if (entry) entry.api.remove(entry.id);
}

export function resetCaptcha(root) {
  const entry = widgets.get(root.querySelector(widgetSelector));
  if (entry) entry.api.reset(entry.id);
}

export function captchaToken(form) {
  const widget = form.querySelector(widgetSelector);
  if (!widget) return '';
  const entry = widgets.get(widget);
  const token = entry?.api.getResponse(entry.id);
  if (token) return token;
  if (entry || widget.parentElement.querySelector('[data-captcha-status]').hidden) {
    status(widget, t('Пройди проверку hCaptcha перед входом.', 'Complete the hCaptcha check before signing in.'));
  }
  return null;
}

export function captchaError(error) {
  if (error.code !== 'captcha_failed' && !error.message?.startsWith('captcha protection:')) return '';
  return siteKey
    ? t('Проверка hCaptcha не принята. Пройди её ещё раз.', 'hCaptcha was rejected. Complete the check again.')
    : t('Supabase требует hCaptcha. Для сайта нужно указать публичный Site Key виджета.',
      'Supabase requires hCaptcha. Add the public hCaptcha Site Key to the site configuration.');
}
