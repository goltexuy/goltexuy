'use client';

import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  enterKeyHint?: 'done' | 'next' | 'go';
  required?: boolean;
  minLength?: number;
  pattern?: string;
  hintAbove?: React.ReactNode;
  hintAboveId?: string;
  errorMessage: string;
  serverError?: string | null;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  placeholder = '••••••••…',
  enterKeyHint = 'done',
  required = true,
  minLength,
  pattern,
  hintAbove,
  hintAboveId,
  errorMessage,
  serverError,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const warningId = useId();
  const errorId = `${id}-error`;

  return (
    <div className="ds-field-group flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary">
          {label} <span aria-hidden="true" className="text-primary-container">*</span>
        </label>
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-describedby={warningId}
          className="min-h-10 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-container hover:text-text-primary transition-colors py-1.5 px-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none cursor-pointer"
        >
          {visible ? (
            <>
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ocultar</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mostrar</span>
            </>
          )}
        </button>
      </div>

      <span id={warningId} className="sr-only">
        Advertencia: al activar esta opción se mostrará tu contraseña en pantalla.
      </span>

      {hintAbove}

      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={false}
        enterKeyHint={enterKeyHint}
        required={required}
        minLength={minLength}
        pattern={pattern}
        aria-describedby={hintAboveId}
        aria-invalid={serverError ? 'true' : undefined}
        data-error={errorId}
        className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container transition-colors"
      />

      <p id={errorId} className="ds-field-error items-center gap-1.5 text-xs text-sale-badge font-medium mt-0.5">
        <span role="img" aria-label="Error">❌</span>
        <span>{serverError || errorMessage}</span>
      </p>
    </div>
  );
}
