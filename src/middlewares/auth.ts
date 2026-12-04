import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function verificarToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (authorization === undefined) {
    return res.status(401).json({
      erro: "Token não informado"
    });
  }

  const partes = authorization.split(" ");

  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return res.status(401).json({
      erro: "Formato do token inválido"
    });
  }

  const token = partes[1];
  const chave = process.env.JWT_SECRET;

  if (chave === undefined || chave === "") {
    return res.status(500).json({
      erro: "Chave JWT não configurada"
    });
  }

  try {
    const dados = jwt.verify(token, chave);

    if (
      typeof dados === "string" ||
      typeof dados.id !== "number"
    ) {
      return res.status(401).json({
        erro: "Token inválido"
      });
    }

    res.locals.usuarioId = dados.id;

    next();

  } catch (erro) {
    return res.status(401).json({
      erro: "Token inválido ou expirado"
    });
  }
}