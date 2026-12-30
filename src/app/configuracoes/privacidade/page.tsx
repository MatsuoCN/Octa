import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { VoltarAsConfiguracoes } from "../Voltar";

export const metadata: Metadata = { title: "Privacidade" };

export default function PrivacidadePage() {
  return (
    <>
      <VoltarAsConfiguracoes />
      <PageHeader titulo="Privacidade" descricao="Como os dados dos alunos são tratados (LGPD)." />
      <p className="mt-4 max-w-xl text-sm">
        O texto dos termos de uso e da política de privacidade ainda precisa ser definido pela federação. Hoje o sistema só guarda o aceite e a
        data dele no cadastro de cada aluno.
      </p>
    </>
  );
}
