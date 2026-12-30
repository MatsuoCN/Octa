"use client";

import { useState, useTransition } from "react";
import type { Acao } from "@/lib/permissoes";
import type { PerfilAcesso } from "@/types";
import { mudarPermissao } from "./actions";

interface Props {
  linhas: { acao: Acao; rotulo: string; marcas: { perfil: PerfilAcesso; rotulo: string; pode: boolean }[] }[];
}

export function Matriz({ linhas }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-sm">
        <thead className="text-muted">
          <tr>
            <th className="p-3 text-left">Ação</th>
            {linhas[0]?.marcas.map((m) => (
              <th key={m.perfil} className="p-3">{m.rotulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.acao} className="border-t border-line">
              <th scope="row" className="p-3 text-left font-semibold">{l.rotulo}</th>
              {l.marcas.map((m) => (
                <td key={m.perfil} className="p-3 text-center">
                  <input
                    type="checkbox"
                    className="size-5 accent-[var(--accent)]"
                    aria-label={`${l.rotulo}: ${m.rotulo}`}
                    checked={m.pode}
                    disabled={m.perfil === "dono" || salvando}
                    onChange={(e) => {
                      const permitido = e.target.checked;
                      iniciar(async () => {
                        const r = await mudarPermissao(m.perfil, l.acao, permitido);
                        setErro(r.ok ? null : r.mensagem);
                      });
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {erro && <p role="alert" className="p-3 text-sm text-accent">{erro}</p>}
    </div>
  );
}
