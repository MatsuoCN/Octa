"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import type { Escola } from "@/types";
import { salvarEscola } from "./actions";

const CAMPOS = [
  ["nome", "Nome da escola"],
  ["cnpj", "CNPJ"],
  ["cep", "CEP"],
  ["endereco", "Endereço"],
  ["cidade", "Cidade"],
  ["uf", "UF"],
  ["telefone", "Telefone"],
  ["email", "E-mail"],
] as const;

export function Formulario({ escola }: { escola: Escola }) {
  const [dados, setDados] = useState(() => Object.fromEntries(CAMPOS.map(([c]) => [c, escola[c] ?? ""])) as Record<(typeof CAMPOS)[number][0], string>);
  const [logo, setLogo] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const [salvando, iniciar] = useTransition();

  return (
    <form
      className="mt-4 flex max-w-xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        iniciar(async () => {
          const r = await salvarEscola(dados);
          setAviso(r.ok ? "Dados salvos." : r.mensagem);
        });
      }}
    >
      {CAMPOS.map(([campo, rotulo]) => (
        <CampoTexto
          key={campo}
          id={campo}
          rotulo={rotulo}
          value={dados[campo]}
          onChange={(e) => {
            setDados({ ...dados, [campo]: e.target.value });
            setAviso("");
          }}
        />
      ))}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Logo (só a prévia por enquanto)
        <input type="file" accept="image/*" className="min-h-11 text-sm font-normal" onChange={(e) => setLogo(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : null)} />
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element -- prévia local, sem envio */}
      {logo && <img src={logo} alt="Prévia do logo" className="size-24 rounded-lg border border-line object-contain" />}
      <button type="submit" disabled={salvando} className={`${BOTAO.primario} self-start`}>
        {salvando ? "Salvando…" : "Salvar"}
      </button>
      <p role="status" className="text-sm text-muted">{aviso}</p>
    </form>
  );
}
