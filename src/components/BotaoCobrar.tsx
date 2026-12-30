"use client";

import { MessageCircle } from "lucide-react";
import { registrarCobranca } from "@/app/financeiro/actions";
import { BOTAO } from "@/components/ui/Botao";

/** Abre o WhatsApp com a mensagem pronta e registra a cobrança na aba Comunicação (FINANCEIRO-04). */
export function BotaoCobrar({
  alunoId,
  href,
  texto,
  rotulo = "Cobrar",
  soIconeNoCelular = false,
}: {
  alunoId: string;
  href: string | null;
  texto: string;
  rotulo?: string;
  soIconeNoCelular?: boolean;
}) {
  if (!href) return <span className="text-xs text-muted">Telefone inválido</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={rotulo}
      className={BOTAO.secundario}
      onClick={() => void registrarCobranca(alunoId, texto)}
    >
      <MessageCircle className="size-4" aria-hidden />
      <span className={soIconeNoCelular ? "hidden sm:inline" : ""}>{rotulo}</span>
    </a>
  );
}
