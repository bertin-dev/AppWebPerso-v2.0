export type FormState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
};

export const initialFormState: FormState = { ok: false, message: "" };

/** Champ piège (honeypot) : invisible pour un humain, rempli par les robots. */
export const HONEYPOT = "website";
