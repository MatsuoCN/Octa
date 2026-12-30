/** Modelos de mensagem e links de WhatsApp. */
import { linkWhatsApp } from "@/lib/perfilAluno";

export const VARIAVEIS_MENSAGEM = ["nome", "valor", "vencimento", "link", "escola"] as const;

export function preencher(texto: string, valores: Partial<Record<(typeof VARIAVEIS_MENSAGEM)[number], string>>): string {
  return texto.replace(/\{(\w+)\}/g, (todo, chave: string) => valores[chave as keyof typeof valores] ?? todo);
}

/** Link de pagamento de exemplo, até o gateway entrar (FUT-04). */
export function linkDePagamento(parcelaId: string): string {
  return `https://pagar.octa.example/${parcelaId}`;
}

export function whatsappComTexto(telefone: string, texto: string): string | null {
  const base = linkWhatsApp(telefone);
  return base && `${base}?text=${encodeURIComponent(texto)}`;
}
