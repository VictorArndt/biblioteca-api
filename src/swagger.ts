
import swaggerUi from "swagger-ui-express";

export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "API de Controle de Empréstimos de Livros",
    version: "1.0.0",
    description:
      "API para gerenciar alunos, livros, empréstimos e devoluções de uma biblioteca."
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Servidor local"
    }
  ],
  tags: [
    {
      name: "Alunos",
      description: "Operações relacionadas aos alunos"
    },
    {
      name: "Livros",
      description: "Operações relacionadas aos livros"
    },
    {
      name: "Empréstimos",
      description: "Operações de empréstimo e devolução"
    }
  ],
  paths: {
    "/alunos": {
      get: {
        tags: ["Alunos"],
        summary: "Listar todos os alunos",
        responses: {
          "200": {
            description: "Lista de alunos retornada com sucesso"
          }
        }
      },
      post: {
        tags: ["Alunos"],
        summary: "Cadastrar um aluno",
        description:
          "Cadastra um aluno na biblioteca. O nome deve possuir pelo menos 3 caracteres e o e-mail deve ser válido e único. Esta operação permite registrar novos usuários para realizar empréstimos de livros.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nome", "email"],
                properties: {
                  nome: {
                    type: "string",
                    minLength: 3,
                    example: "Carlos Oliveira"
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "carlos@email.com"
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Aluno cadastrado com sucesso"
          },
          "400": {
            description: "Dados inválidos"
          }
        }
      }
    },
    "/alunos/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "Identificador do aluno",
          schema: {
            type: "integer",
            minimum: 1
          },
          example: 1
        }
      ],
      get: {
        tags: ["Alunos"],
        summary: "Buscar aluno por ID",
        responses: {
          "200": {
            description: "Aluno encontrado"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Aluno não encontrado"
          }
        }
      },
      put: {
        tags: ["Alunos"],
        summary: "Atualizar um aluno",
        description: "Atualiza o nome e o e-mail de um aluno existente.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nome", "email"],
                properties: {
                  nome: {
                    type: "string",
                    minLength: 3,
                    example: "Carlos Oliveira"
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "carlos.novo@email.com"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Aluno atualizado com sucesso"
          },
          "400": {
            description: "ID ou dados inválidos"
          },
          "404": {
            description: "Aluno não encontrado"
          }
        }
      },
      delete: {
        tags: ["Alunos"],
        summary: "Excluir um aluno",
        description:
          "Exclui um aluno que não possua empréstimos associados.",
        responses: {
          "204": {
            description: "Aluno excluído com sucesso"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Aluno não encontrado"
          },
          "409": {
            description: "Não é possível excluir um aluno que possui empréstimos"
          }
        }
      }
    },
    "/livros": {
      get: {
        tags: ["Livros"],
        summary: "Listar todos os livros",
        responses: {
          "200": {
            description: "Lista de livros retornada com sucesso"
          }
        }
      },
      post: {
        tags: ["Livros"],
        summary: "Cadastrar um livro",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["titulo", "autor"],
                properties: {
                  titulo: {
                    type: "string",
                    example: "Clean Code"
                  },
                  autor: {
                    type: "string",
                    example: "Robert C. Martin"
                  },
                  disponivel: {
                    type: "boolean",
                    example: true
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Livro cadastrado"
          },
          "400": {
            description: "Dados inválidos"
          }
        }
      }
    },
    "/livros/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "Identificador do livro",
          schema: {
            type: "integer",
            minimum: 1
          },
          example: 1
        }
      ],
      get: {
        tags: ["Livros"],
        summary: "Buscar livro por ID",
        responses: {
          "200": {
            description: "Livro encontrado"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Livro não encontrado"
          }
        }
      },
      put: {
        tags: ["Livros"],
        summary: "Atualizar um livro",
        description:
          "Atualiza os dados de um livro existente, incluindo título, autor e disponibilidade.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["titulo", "autor"],
                properties: {
                  titulo: {
                    type: "string",
                    example: "O Pequeno Príncipe"
                  },
                  autor: {
                    type: "string",
                    example: "Antoine de Saint-Exupéry"
                  },
                  disponivel: {
                    type: "boolean",
                    example: true
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Livro atualizado com sucesso"
          },
          "400": {
            description: "ID ou dados inválidos"
          },
          "404": {
            description: "Livro não encontrado"
          }
        }
      },
      delete: {
        tags: ["Livros"],
        summary: "Excluir um livro",
        description:
          "Exclui um livro que não possua empréstimos associados.",
        responses: {
          "204": {
            description: "Livro excluído com sucesso"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Livro não encontrado"
          },
          "409": {
            description: "Não é possível excluir um livro que possui empréstimos"
          }
        }
      }
    },
    "/emprestimos": {
      get: {
        tags: ["Empréstimos"],
        summary: "Listar todos os empréstimos",
        responses: {
          "200": {
            description: "Lista de empréstimos retornada com sucesso"
          }
        }
      },
      post: {
        tags: ["Empréstimos"],
        summary: "Registrar um empréstimo",
        description:
          "Registra um empréstimo utilizando uma transação do Prisma. Primeiro, verifica se o aluno e o livro existem e se o livro está disponível. Em seguida, altera a disponibilidade do livro e registra o empréstimo na mesma transação, mantendo a consistência dos dados. Após o registro, envia um e-mail de confirmação ao aluno pelo Mailtrap. Se a operação transacional falhar, as alterações no banco são revertidas.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["alunoId", "livroId"],
                properties: {
                  alunoId: {
                    type: "integer",
                    minimum: 1,
                    example: 1
                  },
                  livroId: {
                    type: "integer",
                    minimum: 1,
                    example: 2
                  }
                }
              },
              example: {
                alunoId: 1,
                livroId: 2
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Empréstimo registrado"
          },
          "400": {
            description: "Dados inválidos"
          },
          "404": {
            description: "Aluno ou livro não encontrado"
          },
          "409": {
            description: "Livro indisponível"
          }
        }
      }
    },
    "/emprestimos/enviar-historico": {
      post: {
        tags: ["Empréstimos"],
        summary: "Enviar histórico de empréstimos por e-mail",
        description:
          "Busca os empréstimos de um aluno, incluindo os títulos dos livros, as datas dos empréstimos e as datas de devolução. Envia o histórico ao e-mail cadastrado do aluno. Se ele ainda não possuir empréstimos, envia uma mensagem informando que não há registros.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["alunoId"],
                properties: {
                  alunoId: {
                    type: "integer",
                    minimum: 1,
                    example: 1
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Histórico enviado por e-mail"
          },
          "400": {
            description: "Dados inválidos"
          },
          "404": {
            description: "Aluno não encontrado"
          },
          "500": {
            description: "Falha no envio do e-mail"
          }
        }
      }
    },
    "/emprestimos/{id}/devolucao": {
      patch: {
        tags: ["Empréstimos"],
        summary: "Registrar a devolução de um livro",
        description:
          "Registra a data de devolução e atualiza a disponibilidade do livro dentro de uma transação.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador do empréstimo",
            schema: {
              type: "integer",
              minimum: 1
            },
            example: 1
          }
        ],
        responses: {
          "200": {
            description: "Livro devolvido e disponibilidade atualizada"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Empréstimo não encontrado"
          },
          "409": {
            description: "Empréstimo já devolvido"
          }
        }
      }
    },
    "/emprestimos/{id}": {
      delete: {
        tags: ["Empréstimos"],
        summary: "Excluir um empréstimo",
        description:
          "Exclui um empréstimo dentro de uma transação. Se o empréstimo ainda estiver ativo, o livro volta a ficar disponível. Se já tiver sido devolvido, a disponibilidade não é alterada.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador do empréstimo",
            schema: {
              type: "integer",
              minimum: 1
            },
            example: 1
          }
        ],
        responses: {
          "200": {
            description: "Empréstimo excluído com sucesso"
          },
          "400": {
            description: "ID inválido"
          },
          "404": {
            description: "Empréstimo não encontrado"
          }
        }
      }
    }
  }
};

export { swaggerUi };
