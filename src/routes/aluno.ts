import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";

const router = Router();

const alunoSchema = z.object({
  nome: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("Informe um e-mail válido")
});

router.get("/", async (req, res) => {
  const alunos = await prisma.aluno.findMany({
    orderBy: {
      id: "asc"
    }
  });

  return res.json(alunos);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const aluno = await prisma.aluno.findUnique({
    where: { id }
  });

  if (!aluno) {
    return res.status(404).json({
      erro: "Aluno não encontrado"
    });
  }

  return res.json(aluno);
});

router.post("/", async (req, res) => {
  const validacao = alunoSchema.safeParse(req.body);

  if (!validacao.success) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const aluno = await prisma.aluno.create({
    data: validacao.data
  });

  return res.status(201).json(aluno);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const validacao = alunoSchema.safeParse(req.body);

  if (!validacao.success) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const alunoExistente = await prisma.aluno.findUnique({
    where: { id }
  });

  if (!alunoExistente) {
    return res.status(404).json({
      erro: "Aluno não encontrado"
    });
  }

  const aluno = await prisma.aluno.update({
    where: { id },
    data: validacao.data
  });

  return res.json(aluno);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const aluno = await prisma.aluno.findUnique({
    where: { id }
  });

  if (!aluno) {
    return res.status(404).json({
      erro: "Aluno não encontrado"
    });
  }

  const possuiEmprestimos = await prisma.emprestimo.findFirst({
    where: { alunoId: id }
  });

  if (possuiEmprestimos) {
    return res.status(409).json({
      erro: "Não é possível excluir este aluno porque existem empréstimos associados a ele"
    });
  }

  await prisma.aluno.delete({
    where: { id }
  });

  return res.status(204).send();
});

export default router;
