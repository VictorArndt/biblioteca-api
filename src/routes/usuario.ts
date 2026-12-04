import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma.js";
import { verificarToken } from "../middlewares/auth.js";

const router = Router();

const usuarioSchema = z.object({
  nome: z.string().min(3, "Nome inválido").max(100),

  email: z.string().email("E-mail inválido").max(150),

  senha: z.string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
    .regex(/[a-z]/, "A senha deve ter letra minúscula")
    .regex(/[A-Z]/, "A senha deve ter letra maiúscula")
    .regex(/[0-9]/, "A senha deve ter número")
    .regex(/[^a-zA-Z0-9\s]/, "A senha deve ter símbolo")
    .refine(senha => Buffer.byteLength(senha, "utf8") <= 72,
      "A senha deve ter no máximo 72 bytes")
});

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1)
});

// Listar usuários com autenticação
router.get("/", verificarToken, async (req, res) => {
  const usuarios = await prisma.usuario.findMany({
    select: {
      id: true,
      nome: true,
      email: true,
      ultimoLogin: true
    },
    orderBy: {
      id: "asc"
    }
  });

  return res.json(usuarios);
});

// Cadastrar usuário
router.post("/", async (req, res) => {
  const validacao = usuarioSchema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const { nome, email, senha } = validacao.data;

  const usuarioExistente = await prisma.usuario.findUnique({
    where: { email }
  });

  if (usuarioExistente !== null) {
    return res.status(409).json({
      erro: "Este e-mail já está cadastrado"
    });
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  try {
    const usuario = await prisma.$transaction(async (tx) => {
      const novoUsuario = await tx.usuario.create({
        data: {
          nome,
          email,
          senha: senhaHash
        },
        select: {
          id: true,
          nome: true,
          email: true
        }
      });

      await tx.log.create({
        data: {
          usuarioId: novoUsuario.id,
          acao: "Cadastro de usuário"
        }
      });

      return novoUsuario;
    });

    return res.status(201).json(usuario);

  } catch (erro: any) {
    if (erro.code === "P2002") {
      return res.status(409).json({
        erro: "Este e-mail já está cadastrado"
      });
    }

    return res.status(500).json({
      erro: "Erro ao cadastrar usuário"
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  const validacao = loginSchema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos"
    });
  }

  const { email, senha } = validacao.data;

  const usuario = await prisma.usuario.findUnique({
    where: { email }
  });

  if (usuario === null) {
    return res.status(401).json({
      erro: "E-mail ou senha inválidos"
    });
  }

  const senhaCorreta = await bcrypt.compare(
    senha,
    usuario.senha
  );

  if (senhaCorreta === false) {
    await prisma.log.create({
      data: {
        usuarioId: usuario.id,
        acao: "Tentativa de login inválida"
      }
    });

    return res.status(401).json({
      erro: "E-mail ou senha inválidos"
    });
  }

  const chave = process.env.JWT_SECRET;

  if (chave === undefined || chave === "") {
    return res.status(500).json({
      erro: "Chave JWT não configurada"
    });
  }

  const token = jwt.sign(
    {
      id: usuario.id,
      nome: usuario.nome
    },
    chave,
    {
      expiresIn: "1h"
    }
  );

  let mensagem;

  if (usuario.ultimoLogin === null) {
    mensagem = `Bem-vindo, ${usuario.nome}! Este é o seu primeiro acesso ao sistema.`;
  } else {
    const data = usuario.ultimoLogin.toLocaleString(
      "pt-BR",
      { timeZone: "America/Sao_Paulo" }
    );

    mensagem = `Bem-vindo, ${usuario.nome}! Seu último acesso foi em ${data}.`;
  }

  await prisma.$transaction(async (tx) => {
    await tx.usuario.update({
      where: {
        id: usuario.id
      },
      data: {
        ultimoLogin: new Date()
      }
    });

    await tx.log.create({
      data: {
        usuarioId: usuario.id,
        acao: "Login realizado com sucesso"
      }
    });
  });

  return res.json({
    mensagem,
    token
  });
});

export default router;