const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";

/** Classes dos botões do Octa, para <button> e <Link>. */
export const BOTAO = {
  primario: `${BASE} bg-accent text-accent-ink hover:brightness-110`,
  secundario: `${BASE} border border-line bg-surface hover:bg-surface-2`,
};
