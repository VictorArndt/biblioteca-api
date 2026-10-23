# API de Controle de Empréstimos de Livros

API REST desenvolvida com Node.js, Express, TypeScript, Prisma ORM e MySQL para gerenciar alunos, livros e empréstimos de uma biblioteca.

## Tecnologias

- Node.js
- TypeScript
- Express
- Prisma ORM 7
- MySQL
- Zod
- Nodemailer
- Swagger

## Funcionalidades

- Cadastro, consulta, atualização e exclusão de alunos.
- Cadastro, consulta, atualização e exclusão de livros.
- Registro e consulta de empréstimos.
- Registro de devoluções de livros.
- Transações para manter a consistência dos dados.
- Envio de e-mails de confirmação e histórico de empréstimos.
- Documentação interativa com Swagger.

## Instalação

1. Instale o Node.js e o MySQL.
2. Clone este repositório.
3. Entre na pasta do projeto e instale as dependências:

   `npm install`

4. Configure as variáveis de ambiente no arquivo `.env`, usando o `.env.example` como referência.
5. Configure o banco de dados MySQL e execute as migrações conforme o estado do banco.
6. Gere o Prisma Client:

   `npm run prisma:generate`

7. Inicie a API:

   `npm run dev`

## Documentação

Com a API em execução, acesse:

`http://localhost:3001/api-docs`

## Rotas principais

- `/alunos` — gerenciamento de alunos.
- `/livros` — gerenciamento de livros.
- `/emprestimos` — gerenciamento de empréstimos.
- `/emprestimos/enviar-historico` — envio do histórico de empréstimos por e-mail.
- `/emprestimos/:id/devolucao` — registro de devolução.

## Segurança

O arquivo `.env` contém configurações privadas e não deve ser enviado ao GitHub. Configure suas próprias credenciais em cada ambiente.