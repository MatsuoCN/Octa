"use client";

import { Download } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { exportar, type Celula } from "@/lib/exportar";

/** Exporta exatamente as linhas recebidas, ou seja, o que está filtrado na tela. */
export function BotaoExportar({ nome, colunas, linhas }: { nome: string; colunas: string[]; linhas: Celula[][] }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label="Exportar">
      {(["csv", "xlsx"] as const).map((f) => (
        <button
          key={f}
          type="button"
          disabled={linhas.length === 0}
          onClick={() => exportar(nome, colunas, linhas, f)}
          className={BOTAO.secundario}
        >
          <Download className="size-4" aria-hidden />
          {f === "csv" ? "CSV" : "Excel"}
        </button>
      ))}
    </div>
  );
}
