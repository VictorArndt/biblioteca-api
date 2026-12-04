import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

interface DadosEmprestimo {
  nomeAluno: string;
  emailAluno: string;
  tituloLivro: string;
}

interface DadosHistoricoEmprestimos {
  nomeAluno: string;
  emailAluno: string;
  emprestimos: {
    tituloLivro: string;
    dataEmprestimo: Date;
    dataDevolucao: Date | null;
  }[];
}

export async function enviarEmailEmprestimo(
  dados: DadosEmprestimo
) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: dados.emailAluno,
    subject: "Confirmação de empréstimo - Biblioteca",
    text: `Olá, ${dados.nomeAluno}!

O empréstimo do livro "${dados.tituloLivro}" foi registrado com sucesso.

Guarde esta mensagem como confirmação do empréstimo.

Biblioteca`
  });
}

export async function enviarEmailHistoricoEmprestimos(
  dados: DadosHistoricoEmprestimos
) {
  const historico = dados.emprestimos.length > 0
    ? dados.emprestimos.map((emprestimo, indice) => {
        const dataEmprestimo = emprestimo.dataEmprestimo.toLocaleDateString("pt-BR");
        const dataDevolucao = emprestimo.dataDevolucao
          ? emprestimo.dataDevolucao.toLocaleDateString("pt-BR")
          : "Ainda não devolvido";

        return `${indice + 1}. Livro: ${emprestimo.tituloLivro}
Data do empréstimo: ${dataEmprestimo}
Data da devolução: ${dataDevolucao}`;
      }).join("\n\n")
    : "Você ainda não possui empréstimos registrados.";

  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: dados.emailAluno,
    subject: "Histórico de empréstimos - Biblioteca",
    text: `Olá, ${dados.nomeAluno}!

Confira abaixo o seu histórico de empréstimos na biblioteca:

${historico}

Atenciosamente,
Biblioteca`
  });
}

export async function enviarEmailRecuperacao(
  nome: string,
  email: string,
  codigo: string
) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Recuperação de senha - Biblioteca",
    text: `Olá, ${nome}!

Você solicitou a recuperação da sua senha.

Seu código de recuperação é: ${codigo}

O código é válido por 10 minutos.

Caso você não tenha solicitado a recuperação,
ignore este e-mail.

Atenciosamente,
Biblioteca`
  });
}