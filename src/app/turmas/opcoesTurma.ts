import { getInstrutores, getModalidades, getSalas, getTurmas } from "@/lib/api";

/** Listas do formulário de turma. Só roda no servidor. */
export async function buscarOpcoesTurma() {
  const [modalidades, instrutores, salas, turmas] = await Promise.all([getModalidades(), getInstrutores(), getSalas(), getTurmas()]);
  return {
    modalidades: modalidades.map((m) => ({ valor: m.id, rotulo: m.nome })),
    instrutores: instrutores.map((i) => ({ valor: i.id, rotulo: i.nome })),
    salas: salas.filter((s) => s.ativa).map((s) => ({ valor: s.nome, rotulo: s.nome })),
    turmas,
  };
}
