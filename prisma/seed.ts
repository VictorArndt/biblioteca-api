import { prisma } from "../lib/prisma.js";

async function main() {
  const quantidadeAlunos = await prisma.aluno.count();
  const quantidadeLivros = await prisma.livro.count();
  const quantidadeEmprestimos = await prisma.emprestimo.count();

  if (
    quantidadeAlunos > 0 ||
    quantidadeLivros > 0 ||
    quantidadeEmprestimos > 0
  ) {
    console.log("O banco já possui dados. Seed não executado.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const aluno1 = await tx.aluno.create({
      data: {
        nome: "João Silva",
        email: "joao@email.com"
      }
    });

    await tx.aluno.create({
      data: {
        nome: "Maria Souza",
        email: "maria@email.com"
      }
    });

    const livro1 = await tx.livro.create({
      data: {
        titulo: "Dom Casmurro",
        autor: "Machado de Assis",
        disponivel: false
      }
    });

    await tx.livro.create({
      data: {
        titulo: "O Alienista",
        autor: "Machado de Assis",
        disponivel: true
      }
    });

    await tx.livro.create({
      data: {
        titulo: "O Pequeno Príncipe",
        autor: "Antoine de Saint-Exupéry",
        disponivel: true
      }
    });

    await tx.emprestimo.create({
      data: {
        alunoId: aluno1.id,
        livroId: livro1.id
      }
    });
  });

  console.log("Seed executado com sucesso!");
}

main()
  .catch((erro) => {
    console.error("Erro ao executar seed:", erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
