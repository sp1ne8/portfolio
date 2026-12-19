'use strict';

const splitTargets = [...document.querySelectorAll('[data-split]')];

// Wrap every word in an overflow mask so it can slide up. Nested elements such as the
// accent line keep their place. The function is re-run after a language change.
function splitWords(element) {
  let index = 0;
  [...element.querySelectorAll('*'), element].forEach(scope => {
    [...scope.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { fragment.append(document.createTextNode(' ')); return; }
        const mask = document.createElement('span');
        const inner = document.createElement('span');
        mask.className = 'word';
        mask.style.setProperty('--i', String(index++));
        inner.textContent = part;
        mask.append(inner);
        fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
  });
}

// Language switch: Russian text lives in data-ru, English is the original markup text.
const translatable = [...document.querySelectorAll('[data-ru]')];
translatable.forEach(element => { element.dataset.en = element.textContent; });
const languageButtons = [...document.querySelectorAll('[data-language]')];
let currentLanguage = 'en';

function setLanguage(language, updateUrl = true) {
  currentLanguage = language;
  document.documentElement.lang = language;
  translatable.forEach(element => { element.textContent = language === 'ru' ? element.dataset.ru : element.dataset.en; });
  languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  document.title = language === 'ru' ? 'sp1ne — концепт' : 'sp1ne — concept';
  splitTargets.forEach(splitWords);
  try { localStorage.setItem('sp1ne-concept-language', language); } catch { /* Storage can be unavailable. */ }
  if (updateUrl) {
    const url = new URL(window.location.href);
    if (language === 'ru') url.searchParams.set('lang', 'ru');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
}

languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language)));

let savedLanguage = 'en';
try { savedLanguage = localStorage.getItem('sp1ne-concept-language') || 'en'; } catch { /* Use the default. */ }
const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
setLanguage(requestedLanguage === 'ru' || savedLanguage === 'ru' ? 'ru' : 'en', false);

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.documentElement.classList.add('is-motion');
  const targets = document.querySelectorAll('[data-split], [data-reveal]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(target => observer.observe(target));
  } else {
    targets.forEach(target => target.classList.add('is-in'));
  }
}
