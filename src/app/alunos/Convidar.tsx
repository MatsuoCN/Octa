"use client";

import { useState } from "react";
import { Copy, Send } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { Janela } from "@/components/ui/Janela";

export function Convidar({ escolaId }: { escolaId: string }) {
  const [link, setLink] = useState("");
  const [copiado, setCopiado] = useState(false);

  return (
    <>
      <button
        type="button"
        className={BOTAO.secundario}
        onClick={() => {
          setCopiado(false);
          setLink(`${window.location.origin}/convite/${escolaId}`);
        }}
      >
        <Send className="size-4" aria-hidden />
        Convidar aluno
      </button>
      <Janela aberta={link !== ""} onFechar={() => setLink("")} titulo="Convidar aluno">
        <p className="text-sm">Mande este link para o aluno preencher o cadastro no celular.</p>
        <code className="break-all rounded-lg bg-surface-2 p-3 text-sm">{link}</code>
        <button
          type="button"
          className={BOTAO.primario}
          onClick={() => navigator.clipboard.writeText(link).then(() => setCopiado(true), () => setCopiado(false))}
        >
          <Copy className="size-4" aria-hidden />
          {copiado ? "Copiado!" : "Copiar link"}
        </button>
        <a className={BOTAO.secundario} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Faça seu cadastro na escola: ${link}`)}`}>
          Enviar pelo WhatsApp
        </a>
      </Janela>
    </>
  );
}
