"use client";

import { useEffect, useRef } from "react";
import { HONEYPOT, type FormState } from "@/lib/form-state";

/** Champs anti-robot : honeypot caché + horodatage d'affichage du formulaire. */
export function BotTrap() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.value = String(Date.now());
  }, []);
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Ne pas remplir
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input ref={ref} type="hidden" name="_t" defaultValue="" />
    </>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`animate-pop rounded-lg border px-3.5 py-2.5 text-sm ${state.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}
    >
      {state.message}
    </p>
  );
}

export function Field({
  label,
  name,
  error,
  required,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Confirmation après envoi d'un formulaire : coche animée + message. */
export function SuccessPanel({ title, message, children }: { title: string; message?: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="card bg-grid px-6 py-14 text-center">
      <span className="animate-pop mx-auto grid size-16 place-items-center rounded-full border border-success/40 bg-success/15 text-success shadow-[0_0_40px_-8px_rgb(74_222_128/0.7)]">
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5 10 17l9-10" pathLength={1} strokeDasharray={1} className="[animation:draw_0.6s_0.25s_var(--ease-out)_both]" />
        </svg>
      </span>
      <p className="title-caps mt-6 text-2xl">{title}</p>
      {message && <p className="mx-auto mt-2 max-w-md text-muted">{message}</p>}
      {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
