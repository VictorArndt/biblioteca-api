import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { verificarToken } from "../middlewares/auth.js";
import {
  enviarEmailEmprestimo,
  enviarEmailHistoricoEmprestimos
} from "../services/email.js";

const router = Router();

const emprestimoSchema = z.object({
  alunoId: z.number().int().positive("ID do aluno inválido"),
  livroId: z.number().int().positive("ID do livro inválido")
});

router.get("/", async (req, res) => {
  const emprestimos = await prisma.emprestimo.findMany({
    include: {
      aluno: true,
      livro: true
    },
    orderBy: {
      id: "asc"
    }
  });

  return res.json(emprestimos);
});

router.post("/enviar-historico", async (req, res) => {
  const schema = z.object({
    alunoId: z.number().int().positive("ID do aluno inválido")
  });

  const validacao = schema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const aluno = await prisma.aluno.findUnique({
    where: {
      id: validacao.data.alunoId
    }
  });

  if (aluno === null) {
    return res.status(404).json({
      erro: "Aluno não encontrado"
    });
  }

  const emprestimos = await prisma.emprestimo.findMany({
    where: {
      alunoId: aluno.id
    },
    include: {
      livro: true
    },
    orderBy: {
      dataEmprestimo: "desc"
    }
  });

  try {
    await enviarEmailHistoricoEmprestimos({
      nomeAluno: aluno.nome,
      emailAluno: aluno.email,
      emprestimos: emprestimos.map((emprestimo) => ({
        tituloLivro: emprestimo.livro.titulo,
        dataEmprestimo: emprestimo.dataEmprestimo,
        dataDevolucao: emprestimo.dataDevolucao
      }))
    });

    return res.status(200).json({
      mensagem: "Histórico de empréstimos enviado por e-mail",
      email: aluno.email,
      quantidadeEmprestimos: emprestimos.length
    });

  } catch (erro) {
    console.error("Erro ao enviar histórico por e-mail:", erro);

    return res.status(500).json({
      erro: "Não foi possível enviar o histórico por e-mail"
    });
  }
});

router.post("/", verificarToken, async (req, res) => {
  const validacao = emprestimoSchema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const { alunoId, livroId } = validacao.data;

  const usuarioId = res.locals.usuarioId;

  const resultado = await prisma.$transaction(async (tx) => {
    const aluno = await tx.aluno.findUnique({
      where: { id: alunoId }
    });

    if (aluno === null) {
      return {
        status: 404,
        erro: "Aluno não encontrado"
      };
    }

    const livro = await tx.livro.findUnique({
      where: { id: livroId }
    });

    if (livro === null) {
      return {
        status: 404,
        erro: "Livro não encontrado"
      };
    }

    if (livro.disponivel === false) {
      return {
        status: 409,
        erro: "Este livro não está disponível para empréstimo"
      };
    }

    const livroAtualizado = await tx.livro.updateMany({
      where: {
        id: livroId,
        disponivel: true
      },
      data: {
        disponivel: false
      }
    });

    if (livroAtualizado.count === 0) {
      return {
        status: 409,
        erro: "Este livro já foi emprestado"
      };
    }

    const emprestimo = await tx.emprestimo.create({
      data: {
        alunoId,
        livroId,
        usuarioId
      },
      include: {
        aluno: true,
        livro: true
      }
    });

    await tx.log.create({
      data: {
        usuarioId,
        acao: "Cadastro de empréstimo"
      }
    });

    return {
      status: 201,
      emprestimo
    };
  });

  if ("erro" in resultado) {
    return res.status(resultado.status).json({
      erro: resultado.erro
    });
  }

  enviarEmailEmprestimo({
    nomeAluno: resultado.emprestimo.aluno.nome,
    emailAluno: resultado.emprestimo.aluno.email,
    tituloLivro: resultado.emprestimo.livro.titulo
  }).catch((erro) => {
    console.error("Erro ao enviar e-mail:", erro);
  });

  return res.status(201).json(resultado.emprestimo);
});

router.patch("/:id/devolucao", async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isInteger(id) === false || id <= 0) {
    return res.status(400).json({
      erro: "ID do empréstimo inválido"
    });
  }

  const resultado = await prisma.$transaction(async (tx) => {
    const emprestimo = await tx.emprestimo.findUnique({
      where: { id }
    });

    if (emprestimo === null) {
      return {
        status: 404,
        erro: "Empréstimo não encontrado"
      };
    }

    if (emprestimo.dataDevolucao !== null) {
      return {
        status: 409,
        erro: "Este empréstimo já foi devolvido"
      };
    }

    await tx.emprestimo.update({
      where: { id },
      data: {
        dataDevolucao: new Date()
      }
    });

    await tx.livro.update({
      where: {
        id: emprestimo.livroId
      },
      data: {
        disponivel: true
      }
    });

    return {
      status: 200,
      mensagem: "Livro devolvido com sucesso"
    };
  });

  if ("erro" in resultado) {
    return res.status(resultado.status).json({
      erro: resultado.erro
    });
  }

  return res.status(200).json(resultado);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isInteger(id) === false || id <= 0) {
    return res.status(400).json({
      erro: "ID do empréstimo inválido"
    });
  }

  const resultado = await prisma.$transaction(async (tx) => {
    const emprestimo = await tx.emprestimo.findUnique({
      where: { id }
    });

    if (emprestimo === null) {
      return {
        status: 404,
        erro: "Empréstimo não encontrado"
      };
    }

    await tx.emprestimo.delete({
      where: { id }
    });

    if (emprestimo.dataDevolucao === null) {
      await tx.livro.update({
        where: {
          id: emprestimo.livroId
        },
        data: {
          disponivel: true
        }
      });
    }

    return {
      status: 200,
      mensagem: "Empréstimo excluído com sucesso"
    };
  });

  if ("erro" in resultado) {
    return res.status(resultado.status).json({
      erro: resultado.erro
    });
  }

  return res.status(200).json(resultado);
});

export default router;