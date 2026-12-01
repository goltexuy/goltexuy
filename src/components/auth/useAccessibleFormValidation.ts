'use client';

import { useEffect } from 'react';

function linkError(el: HTMLElement, shown: boolean) {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) {
    el.setAttribute('aria-describedby', ids.join(' '));
  } else {
    el.removeAttribute('aria-describedby');
  }
}

function spokenText(node: HTMLElement): string {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy
    .querySelectorAll('[role="img"][aria-label]')
    .forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
  return (copy.textContent || '').replace(/\s+/g, ' ').trim();
}

export function useAccessibleFormValidation(
  formRef: React.RefObject<HTMLFormElement | null>,
) {
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'sr-only';
    form.append(announcer);

    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: HTMLElement | null = null;
    const flagged = new WeakSet<HTMLElement>();
    const announced = new WeakSet<HTMLElement>();

    const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;

      const labelEl = el.labels?.[0];
      const label = labelEl ? `${spokenText(labelEl)}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    const syncAria = (target: EventTarget | null, announce = false) => {
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches('input, select, textarea')) return;

      const field = target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const supportsUserInvalid =
        typeof CSS !== 'undefined' && CSS.supports?.('selector(:user-invalid)');
      const invalid = supportsUserInvalid
        ? field.matches(':user-invalid')
        : field.classList.contains('user-invalid-fallback');

      if (invalid) {
        if (announce && !announced.has(field)) {
          announceError(field);
          announced.add(field);
        }
        field.setAttribute('aria-invalid', 'true');
        linkError(field, true);
        flagged.add(field);
      } else if (flagged.has(field) || field.getAttribute('aria-invalid') !== 'true') {
        field.setAttribute('aria-invalid', 'false');
        linkError(field, false);
        flagged.delete(field);
        announced.delete(field);
        if (announcedField === field) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    const handleBlur = (e: FocusEvent) => syncAria(e.target, true);
    const handleInput = (e: Event) => {
      if (e.target instanceof HTMLElement && e.target.hasAttribute('aria-invalid')) {
        syncAria(e.target, false);
      }
    };
    const handleChange = (e: Event) => syncAria(e.target, true);
    const handleInvalid = (e: Event) => {
      if (e.target instanceof HTMLElement) {
        announced.add(e.target);
        syncAria(e.target, false);
      }
    };
    const handleReset = () => {
      setTimeout(() => {
        form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));
      });
    };

    form.addEventListener('blur', handleBlur, true);
    form.addEventListener('input', handleInput);
    form.addEventListener('change', handleChange, true);
    form.addEventListener('invalid', handleInvalid, true);
    form.addEventListener('reset', handleReset, true);

    return () => {
      clearTimeout(announceTimer);
      form.removeEventListener('blur', handleBlur, true);
      form.removeEventListener('input', handleInput);
      form.removeEventListener('change', handleChange, true);
      form.removeEventListener('invalid', handleInvalid, true);
      form.removeEventListener('reset', handleReset, true);
      announcer.remove();
    };
  }, [formRef]);
}
