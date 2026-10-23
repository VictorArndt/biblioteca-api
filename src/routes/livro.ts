
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";

const router = Router();

const livroSchema = z.object({
  titulo: z.string().min(1, "O título é obrigatório"),
  autor: z.string().min(1, "O autor é obrigatório"),
  disponivel: z.boolean().optional()
});

router.get("/", async (req, res) => {
  const livros = await prisma.livro.findMany({
    orderBy: {
      id: "asc"
    }
  });

  return res.json(livros);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const livro = await prisma.livro.findUnique({
    where: { id }
  });

  if (!livro) {
    return res.status(404).json({
      erro: "Livro não encontrado"
    });
  }

  return res.json(livro);
});

router.post("/", async (req, res) => {
  const validacao = livroSchema.safeParse(req.body);

  if (!validacao.success) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const livro = await prisma.livro.create({
    data: validacao.data
  });

  return res.status(201).json(livro);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const validacao = livroSchema.safeParse(req.body);

  if (!validacao.success) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const livroExistente = await prisma.livro.findUnique({
    where: { id }
  });

  if (!livroExistente) {
    return res.status(404).json({
      erro: "Livro não encontrado"
    });
  }

  const livro = await prisma.livro.update({
    where: { id },
    data: validacao.data
  });

  return res.json(livro);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido"
    });
  }

  const livro = await prisma.livro.findUnique({
    where: { id }
  });

  if (!livro) {
    return res.status(404).json({
      erro: "Livro não encontrado"
    });
  }

  const possuiEmprestimos = await prisma.emprestimo.findFirst({
    where: { livroId: id }
  });

  if (possuiEmprestimos) {
    return res.status(409).json({
      erro: "Não é possível excluir este livro porque existem empréstimos associados a ele"
    });
  }

  await prisma.livro.delete({
    where: { id }
  });

  return res.status(204).send();
});

export default router;
