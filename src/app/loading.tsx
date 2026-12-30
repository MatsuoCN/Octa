import { Bloco, Esqueleto } from "@/components/ui/Esqueleto";

export default function CarregandoInicio() {
  return (
    <>
      <Bloco className="h-8 w-48" />
      <Esqueleto formato="cards" quantos={4} />
    </>
  );
}
