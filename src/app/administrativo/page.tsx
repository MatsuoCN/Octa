import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Shapes } from "lucide-react";
import { EmConstrucao, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Administrativo" };

/** Cadastros que já têm tela. Os outros seguem em construção. */
const CADASTROS = [
  {
    href: "/administrativo/modalidades",
    titulo: "Modalidades",
    descricao: "As 8 modalidades, quais a escola oferece e os níveis de graduação de cada uma.",
    icone: Shapes,
  },
];

export default function AdministrativoPage() {
  return (
    <>
      <PageHeader titulo="Administrativo" descricao="Cadastros da escola." />
      <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {CADASTROS.map(({ href, titulo, descricao, icone: Icone }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2"
            >
              <Icone className="size-5 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{titulo}</span>
                <span className="block text-sm text-muted">{descricao}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <EmConstrucao
        itens={[
          "Contratos, Cupom de Desconto, Local, Metas, Métodos de Pagamento",
          "Motivos de Encerramento, Feed (Notícias), Perfil de Acesso, Serviços, Templates e Usuários",
        ]}
      />
    </>
  );
}
