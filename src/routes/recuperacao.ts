import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import { enviarEmailRecuperacao } from "../services/email.js";

const router = Router();

const recuperarSchema = z.object({
  email: z.string().email("E-mail inválido")
});

const redefinirSchema = z.object({
  email: z.string().email("E-mail inválido"),

  codigo: z.string().length(16, "Código inválido"),

  novaSenha: z.string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
    .regex(/[a-z]/, "A senha deve ter letra minúscula")
    .regex(/[A-Z]/, "A senha deve ter letra maiúscula")
    .regex(/[0-9]/, "A senha deve ter número")
    .regex(/[^a-zA-Z0-9\s]/, "A senha deve ter símbolo")
    .refine(
      senha => Buffer.byteLength(senha, "utf8") <= 72,
      "A senha deve ter no máximo 72 bytes"
    )
});

// Solicitar recuperação de senha
router.post("/recuperar-senha", async (req, res) => {
  const validacao = recuperarSchema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const { email } = validacao.data;

  const usuario = await prisma.usuario.findUnique({
    where: { email }
  });

  const mensagem =
    "Se o e-mail estiver cadastrado, o código será enviado.";

  if (usuario === null) {
    return res.status(200).json({ mensagem });
  }

  const codigo = randomBytes(8).toString("hex");

  const codigoHash = await bcrypt.hash(codigo, 10);

  const validade = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.usuario.update({
    where: {
      id: usuario.id
    },
    data: {
      codigoRecuperacao: codigoHash,
      validadeCodigo: validade
    }
  });

  try {
    await enviarEmailRecuperacao(
      usuario.nome,
      usuario.email,
      codigo
    );

    return res.status(200).json({ mensagem });

  } catch (erro) {
    console.error("Erro ao enviar código:", erro);

    await prisma.usuario.updateMany({
      where: {
        id: usuario.id,
        codigoRecuperacao: codigoHash
      },
      data: {
        codigoRecuperacao: null,
        validadeCodigo: null
      }
    });

    return res.status(200).json({ mensagem });
  }
});

// Redefinir senha
router.post("/redefinir-senha", async (req, res) => {
  const validacao = redefinirSchema.safeParse(req.body);

  if (validacao.success === false) {
    return res.status(400).json({
      erro: "Dados inválidos",
      detalhes: validacao.error.flatten()
    });
  }

  const { email, codigo, novaSenha } = validacao.data;

  const usuario = await prisma.usuario.findUnique({
    where: { email }
  });

  if (usuario === null) {
    return res.status(400).json({
      erro: "Código inválido ou expirado"
    });
  }

  if (
    usuario.codigoRecuperacao === null ||
    usuario.validadeCodigo === null
  ) {
    return res.status(400).json({
      erro: "Código inválido ou expirado"
    });
  }

  if (usuario.validadeCodigo <= new Date()) {
    return res.status(400).json({
      erro: "Código inválido ou expirado"
    });
  }

  const codigoCorreto = await bcrypt.compare(
    codigo,
    usuario.codigoRecuperacao
  );

  if (codigoCorreto === false) {
    return res.status(400).json({
      erro: "Código inválido ou expirado"
    });
  }

  const senhaHash = await bcrypt.hash(novaSenha, 10);

  const resultado = await prisma.$transaction(async (tx) => {
    const atualizado = await tx.usuario.updateMany({
      where: {
        id: usuario.id,
        codigoRecuperacao: usuario.codigoRecuperacao,
        validadeCodigo: {
          gt: new Date()
        }
      },
      data: {
        senha: senhaHash,
        codigoRecuperacao: null,
        validadeCodigo: null
      }
    });

    if (atualizado.count === 0) {
      return false;
    }

    await tx.log.create({
      data: {
        usuarioId: usuario.id,
        acao: "Recuperação de senha realizada"
      }
    });

    return true;
  });

  if (resultado === false) {
    return res.status(400).json({
      erro: "Código inválido ou expirado"
    });
  }

  return res.status(200).json({
    mensagem: "Senha alterada com sucesso"
  });
});

export default router;