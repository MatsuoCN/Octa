import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { ItemDoAluno } from "@/types";

export function ListaDeItens({ itens, vazio }: { itens: ItemDoAluno[]; vazio: string }) {
  if (itens.length === 0) return <p className="text-muted">{vazio}</p>;
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
      {itens.map((i) => (
        <li key={i.id} className="flex flex-wrap gap-x-4 px-4 py-3">
          <span className="flex-1 font-semibold">{i.descricao}</span>
          <span className="text-muted">{formatarData(i.data)}</span>
          <span className="tabular-nums">{formatarMoeda(i.valor)}</span>
        </li>
      ))}
    </ul>
  );
}
