# API de Controle de Empréstimos de Livros

API REST desenvolvida com Node.js, Express, TypeScript, Prisma ORM e MySQL para gerenciar alunos, livros, empréstimos e usuários de uma biblioteca.

## Tecnologias

- Node.js
- TypeScript
- Express
- Prisma ORM 7
- MySQL
- Zod
- Nodemailer
- Swagger
- Bcrypt
- JSON Web Token (JWT)

## Funcionalidades

- Cadastro, consulta, atualização e exclusão de alunos.
- Cadastro, consulta, atualização e exclusão de livros.
- Registro, consulta e exclusão de empréstimos.
- Registro de devoluções de livros.
- Transações para manter a consistência dos dados.
- Envio de e-mails de confirmação e histórico de empréstimos.
- Cadastro e listagem de usuários.
- Armazenamento de senhas utilizando hash bcrypt.
- Validação de e-mail único e composição da senha.
- Login com geração de token JWT.
- Middleware de autenticação.
- Recuperação de senha por e-mail.
- Registro de logs das ações dos usuários.
- Registro da data e hora do último login.
- Documentação interativa com Swagger.

## Instalação

1. Instale o Node.js e o MySQL.
2. Clone este repositório.
3. Entre na pasta do projeto e instale as dependências:

   `npm install`

4. Configure as variáveis de ambiente no arquivo `.env`, usando o `.env.example` como referência.
5. Configure o banco de dados MySQL e execute as migrações:

   `npx prisma migrate deploy --config prisma7.config.ts`

6. Gere o Prisma Client:

   `npm run prisma:generate`

7. Inicie a API:

   `npm run dev`

## Documentação

Com a API em execução, acesse:

`http://localhost:3001/api-docs`

## Rotas principais

| Método | Rota | Descrição |
|---|---|---|
| GET / POST | /alunos | Listar e cadastrar alunos |
| GET / PUT / DELETE | /alunos/:id | Consultar, atualizar e excluir alunos |
| GET / POST | /livros | Listar e cadastrar livros |
| GET / PUT / DELETE | /livros/:id | Consultar, atualizar e excluir livros |
| GET | /emprestimos | Listar empréstimos |
| POST | /emprestimos | Registrar empréstimo |
| DELETE | /emprestimos/:id | Excluir empréstimo |
| PATCH | /emprestimos/:id/devolucao | Registrar devolução |
| POST | /emprestimos/enviar-historico | Enviar histórico por e-mail |
| POST | /usuarios | Cadastrar usuário |
| GET | /usuarios | Listar usuários |
| POST | /usuarios/login | Realizar login |
| POST | /usuarios/recuperar-senha | Solicitar recuperação de senha |
| POST | /usuarios/redefinir-senha | Alterar senha esquecida |

## Autenticação

O login gera um token JWT com validade de uma hora.

As seguintes rotas exigem autenticação:

- GET /usuarios
- POST /emprestimos

O token deve ser enviado no cabeçalho Authorization, utilizando o padrão Bearer Token.

## Validação de senha

A senha deve possuir:

- Pelo menos 8 caracteres.
- Uma letra maiúscula.
- Uma letra minúscula.
- Um número.
- Um símbolo.

As senhas são armazenadas utilizando hash bcrypt.

## Recuperação de senha

O sistema gera um código aleatório de 16 caracteres e envia por e-mail utilizando o Nodemailer e o Mailtrap.

O código possui validade de 10 minutos, é armazenado utilizando hash e não pode ser reutilizado após a alteração da senha.

## Logs

O sistema registra cinco tipos de ações:

- Cadastro de usuário.
- Login realizado com sucesso.
- Tentativa de login inválida.
- Cadastro de empréstimo.
- Recuperação de senha realizada.

Cada registro possui a identificação do usuário, a ação realizada e a data e hora.

## Recurso adicional — Último login

O sistema armazena a data e hora do último login do usuário.

Ao realizar o login, o usuário recebe uma mensagem informando a data e hora do acesso anterior. Caso seja o primeiro acesso, recebe uma mensagem de boas-vindas.

## Testes

As funcionalidades foram testadas utilizando o Bruno, Swagger, MySQL Workbench e Mailtrap.

## Segurança

O arquivo `.env` contém configurações privadas, credenciais do banco de dados, configurações de e-mail e a chave secreta JWT.

Esse arquivo não deve ser enviado ao GitHub. Configure suas próprias credenciais em cada ambiente.