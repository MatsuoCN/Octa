import type { ReactNode } from "react";

/** Estado vazio: o que falta e um botão para a ação principal da tela (BASE-04). */
export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-line bg-surface p-8 text-center">
      <p className="font-semibold">{titulo}</p>
      {texto && <p className="mt-1 text-sm text-muted">{texto}</p>}
      {acao && <div className="mt-4 flex justify-center">{acao}</div>}
    </div>
  );
}
