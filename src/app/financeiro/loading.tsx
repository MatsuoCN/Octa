import { Bloco, Esqueleto } from "@/components/ui/Esqueleto";

export default function CarregandoFinanceiro() {
  return (
    <>
      <Bloco className="h-8 w-48" />
      <Esqueleto formato="tabela" quantos={6} />
    </>
  );
}
