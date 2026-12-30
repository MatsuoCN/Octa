import type { Metadata } from "next";
import Link from "next/link";
import { Bell, FileUp, History, School, ShieldCheck, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Configurações" };

const CARDS = [
  { href: "/configuracoes/importar", titulo: "Importar dados da NextFit", descricao: "Traga alunos, contratos e parcelas em uma tarde.", icone: FileUp, destaque: true },
  { href: "/configuracoes/escola", titulo: "Dados da escola", descricao: "Nome, CNPJ, endereço, contato e logo.", icone: School },
  { href: "/configuracoes/pagamento", titulo: "Conta de pagamento", descricao: "Situação da conta, banco e taxas.", icone: Wallet },
  { href: "/configuracoes/notificacoes", titulo: "Notificações", descricao: "Lembretes de vencimento e de aula.", icone: Bell },
  { href: "/configuracoes/privacidade", titulo: "Privacidade", descricao: "Termos e tratamento de dados.", icone: ShieldCheck },
  { href: "/configuracoes/importacoes", titulo: "Histórico de importações", descricao: "O que foi importado, quando e por quem.", icone: History },
];

export default function ConfiguracoesPage() {
  return (
    <>
      <PageHeader titulo="Configurações" descricao="Dados da escola, pagamentos e importação." />
      <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {CARDS.map(({ href, titulo, descricao, icone: Icone, destaque }) => (
          <li key={href} className={destaque ? "md:col-span-2" : ""}>
            <Link href={href} className={`flex min-h-11 items-center gap-3 rounded-xl border bg-surface p-4 hover:bg-surface-2 ${destaque ? "border-accent" : "border-line"}`}>
              <Icone className="size-5 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{titulo}</span>
                <span className="block text-sm text-muted">{descricao}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
