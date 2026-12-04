import express from "express";
import alunoRoutes from "./routes/aluno.js";
import livroRoutes from "./routes/livro.js";
import emprestimoRoutes from "./routes/emprestimo.js";
import usuarioRoutes from "./routes/usuario.js";
import recuperacaoRoutes from "./routes/recuperacao.js";
import { swaggerDocument, swaggerUi } from "./swagger.js";

const app = express();
const PORT = 3001;

app.use(express.json());

app.use("/api-docs", swaggerUi.serve,
  swaggerUi.setup(swaggerDocument));

app.get("/", (req, res) => {
  res.json({
    mensagem: "API da Biblioteca funcionando!"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok"
  });
});

app.use("/alunos", alunoRoutes);
app.use("/livros", livroRoutes);
app.use("/emprestimos", emprestimoRoutes);
app.use("/usuarios", usuarioRoutes);
app.use("/usuarios", recuperacaoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor executando em http://localhost:${PORT}`);
});