"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";

/** Mensagem clara com "Tentar de novo". Sem `onTentar`, busca os dados da página outra vez. */
export function ErroAoCarregar({
  mensagem = "Não foi possível carregar agora.",
  onTentar,
}: {
  mensagem?: string;
  onTentar?: () => void;
}) {
  const router = useRouter();
  const [tentando, iniciar] = useTransition();
  return (
    <div role="alert" className="mt-4 rounded-xl border border-line bg-surface p-6 text-center">
      <TriangleAlert className="mx-auto size-6 text-accent" aria-hidden />
      <p className="mt-2 text-sm text-muted">{mensagem}</p>
      <button
        type="button"
        disabled={tentando}
        onClick={() => iniciar(() => (onTentar ? onTentar() : router.refresh()))}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2 disabled:opacity-60"
      >
        <RotateCw className={`size-4 ${tentando ? "motion-safe:animate-spin" : ""}`} aria-hidden />
        Tentar de novo
      </button>
    </div>
  );
}

/** Conteúdo dos arquivos error.tsx de cada seção. */
export default function ErroSecao({ retry, reset }: { retry?: () => void; reset?: () => void }) {
  return <ErroAoCarregar mensagem="Algo deu errado ao abrir esta tela." onTentar={retry ?? reset} />;
}
