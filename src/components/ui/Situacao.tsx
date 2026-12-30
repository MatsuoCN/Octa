import { SITUACOES } from "@/lib/financeiro";
import type { SituacaoParcela } from "@/types";

export function EtiquetaSituacao({ situacao }: { situacao: SituacaoParcela }) {
  const s = SITUACOES[situacao];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${s.classes}`}>{s.rotulo}</span>;
}
