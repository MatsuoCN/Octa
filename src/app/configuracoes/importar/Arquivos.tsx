"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { decodificar, lerCsv, montarArquivo, NOMES_RELATORIO, type ArquivoLido } from "@/lib/importacao/leitura";
import { buscarExemplos } from "./actions";

async function ler(arquivo: File, origem: "nextfit" | "generica"): Promise<ArquivoLido> {
  if (/\.csv$/i.test(arquivo.name)) {
    return montarArquivo(arquivo.name, lerCsv(decodificar(new Uint8Array(await arquivo.arrayBuffer()))), origem);
  }
  if (/\.xlsx$/i.test(arquivo.name)) {
    const { readSheet } = await import("read-excel-file/browser");
    const tabela = await readSheet(arquivo);
    const texto = tabela.map((l) => l.map((v) => ((v as unknown) instanceof Date ? (v as unknown as Date).toISOString().slice(0, 10) : String(v ?? ""))));
    return montarArquivo(arquivo.name, texto, origem);
  }
  throw new Error("formato");
}

interface Props {
  origem: "nextfit" | "generica";
  arquivos: ArquivoLido[];
  onMudar: (arquivos: ArquivoLido[]) => void;
}

export function Arquivos({ origem, arquivos, onMudar }: Props) {
  const [erros, setErros] = useState<string[]>([]);

  async function receber(lista: FileList | File[]) {
    const lidos: ArquivoLido[] = [];
    const falhas: string[] = [];
    for (const arquivo of Array.from(lista)) {
      try {
        lidos.push(await ler(arquivo, origem));
      } catch {
        falhas.push(`${arquivo.name}: não consegui ler. Envie um arquivo .xlsx ou .csv.`);
      }
    }
    setErros(falhas);
    onMudar([...arquivos.filter((a) => !lidos.some((l) => l.nome === a.nome)), ...lidos]);
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void receber(e.dataTransfer.files);
        }}
        className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-line bg-surface p-8 text-center"
      >
        <Upload className="size-6 text-muted" aria-hidden />
        <p>Arraste os arquivos .xlsx ou .csv para cá</p>
        <label className={`${BOTAO.secundario} cursor-pointer focus-within:outline-2`}>
          Escolher arquivos
          <input
            type="file"
            multiple
            accept=".csv,.xlsx"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files) void receber(e.target.files);
            }}
          />
        </label>
        <button
          type="button"
          className="min-h-11 text-sm font-semibold text-accent hover:underline"
          onClick={async () => {
            setErros([]);
            onMudar((await buscarExemplos()).map((a) => montarArquivo(a.nome, lerCsv(a.conteudo), origem)));
          }}
        >
          Usar arquivos de exemplo
        </button>
      </div>
      {erros.map((e) => (
        <p key={e} role="alert" className="text-sm text-accent">{e}</p>
      ))}
      <ul className="flex flex-col gap-2">
        {arquivos.map((a) => (
          <li key={a.nome} className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
            <span className="flex-1 font-semibold">{a.nome}</span>
            <span className={a.tipo ? "text-ok" : "text-accent"}>
              {a.tipo ? `Reconhecido: ${NOMES_RELATORIO[a.tipo]} · ${a.linhas.length} linhas` : "Não reconhecido (fica de fora)"}
            </span>
            <button type="button" className="min-h-11 px-2 text-muted hover:underline" onClick={() => onMudar(arquivos.filter((x) => x !== a))}>
              Retirar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
