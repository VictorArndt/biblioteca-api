import swaggerUi from "swagger-ui-express";

export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "API de Controle de Empréstimos de Livros",
    version: "2.0.0",
    description:
      "API para gerenciar alunos, livros, empréstimos, devoluções e usuários de uma biblioteca. Possui autenticação JWT, recuperação de senha por e-mail, registro de logs e controle do último acesso."
  },

  servers: [
    {
      url: "http://localhost:3001",
      description: "Servidor local"
    }
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Informe o token recebido na rota de login."
      }
    }
  },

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
    },
    {
      name: "Usuários",
      description: "Cadastro, autenticação e recuperação de senha"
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
          "Cadastra um aluno na biblioteca. O nome deve possuir pelo menos 3 caracteres e o e-mail deve ser válido e único.",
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
        description:
          "Atualiza o nome e o e-mail de um aluno existente.",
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
            description: "O aluno possui empréstimos associados"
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
          "Atualiza o título, autor e disponibilidade de um livro.",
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
            description: "O livro possui empréstimos associados"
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
          "Registra um empréstimo utilizando uma transação do Prisma. Verifica a existência do aluno e do livro, altera a disponibilidade do livro, registra o usuário autenticado e cria um log da operação. Após o registro, envia um e-mail de confirmação ao aluno.",
        security: [
          {
            bearerAuth: []
          }
        ],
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
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Empréstimo registrado com sucesso"
          },
          "400": {
            description: "Dados inválidos"
          },
          "401": {
            description: "Token não informado, inválido ou expirado"
          },
          "404": {
            description: "Aluno ou livro não encontrado"
          },
          "409": {
            description: "Livro indisponível"
          },
          "500": {
            description: "Erro interno do servidor"
          }
        }
      }
    },

    "/emprestimos/enviar-historico": {
      post: {
        tags: ["Empréstimos"],
        summary: "Enviar histórico de empréstimos por e-mail",
        description:
          "Busca os empréstimos de um aluno e envia o histórico ao e-mail cadastrado. Caso não existam empréstimos, envia uma mensagem informando que não há registros.",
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
            description: "Livro devolvido com sucesso"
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
          "Exclui um empréstimo dentro de uma transação. Se o empréstimo estiver ativo, o livro volta a ficar disponível.",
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
    },

    "/usuarios": {
      get: {
        tags: ["Usuários"],
        summary: "Listar todos os usuários",
        description:
          "Lista os usuários cadastrados, incluindo ID, nome, e-mail e último login. As senhas e os códigos de recuperação não são retornados. Requer autenticação JWT.",
        security: [
          {
            bearerAuth: []
          }
        ],
        responses: {
          "200": {
            description: "Usuários listados com sucesso"
          },
          "401": {
            description: "Token não informado, inválido ou expirado"
          },
          "500": {
            description: "Erro interno do servidor"
          }
        }
      },

      post: {
        tags: ["Usuários"],
        summary: "Cadastrar um usuário",
        description:
          "Cadastra um usuário com e-mail único. A senha deve possuir pelo menos 8 caracteres, incluindo letra maiúscula, letra minúscula, número e símbolo, com limite de 72 bytes. A senha é armazenada utilizando hash bcrypt. A operação gera um registro de log.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nome", "email", "senha"],
                properties: {
                  nome: {
                    type: "string",
                    minLength: 3,
                    maxLength: 100,
                    example: "Usuario Exemplo"
                  },
                  email: {
                    type: "string",
                    format: "email",
                    maxLength: 150,
                    example: "usuario@example.com"
                  },
                  senha: {
                    type: "string",
                    format: "password",
                    minLength: 8,
                    example: "Exemplo@123"
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Usuário cadastrado com sucesso"
          },
          "400": {
            description: "Dados inválidos ou senha fora do padrão"
          },
          "409": {
            description: "E-mail já cadastrado"
          },
          "500": {
            description: "Erro ao cadastrar usuário"
          }
        }
      }
    },

    "/usuarios/login": {
      post: {
        tags: ["Usuários"],
        summary: "Realizar login",
        description:
          "Valida o e-mail e a senha utilizando bcrypt. Gera um token JWT com validade de uma hora. Informa a data e hora do último acesso ou uma mensagem de primeiro acesso. Atualiza o último login e registra os acessos bem-sucedidos e as tentativas com senha incorreta de usuários cadastrados.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "senha"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "usuario@example.com"
                  },
                  senha: {
                    type: "string",
                    format: "password",
                    example: "Exemplo@123"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Login realizado com sucesso",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    mensagem: {
                      type: "string",
                      example:
                        "Bem-vindo, Usuario Exemplo! Este é o seu primeiro acesso ao sistema."
                    },
                    token: {
                      type: "string",
                      description: "Token JWT de autenticação"
                    }
                  }
                }
              }
            }
          },
          "400": {
            description: "Dados inválidos"
          },
          "401": {
            description: "E-mail ou senha inválidos"
          },
          "500": {
            description: "Erro interno do servidor"
          }
        }
      }
    },

    "/usuarios/recuperar-senha": {
      post: {
        tags: ["Usuários"],
        summary: "Solicitar recuperação de senha",
        description:
          "Gera um código aleatório de 16 caracteres, armazena seu hash no banco de dados e envia o código por e-mail. O código possui validade de 10 minutos. A resposta não informa se o e-mail está cadastrado.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "usuario@example.com"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Solicitação de recuperação processada",
            content: {
              "application/json": {
                example: {
                  mensagem:
                    "Se o e-mail estiver cadastrado, o código será enviado."
                }
              }
            }
          },
          "400": {
            description: "Dados inválidos"
          },
          "500": {
            description: "Erro interno do servidor"
          }
        }
      }
    },

    "/usuarios/redefinir-senha": {
      post: {
        tags: ["Usuários"],
        summary: "Redefinir senha",
        description:
          "Valida o código de recuperação e sua data de validade. A nova senha deve seguir as mesmas regras do cadastro. A senha é armazenada utilizando bcrypt, o código é invalidado e a recuperação é registrada na tabela de logs.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "codigo", "novaSenha"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "usuario@example.com"
                  },
                  codigo: {
                    type: "string",
                    minLength: 16,
                    maxLength: 16,
                    example: "a1b2c3d4e5f67890"
                  },
                  novaSenha: {
                    type: "string",
                    format: "password",
                    minLength: 8,
                    example: "NovaSenha@123"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Senha alterada com sucesso",
            content: {
              "application/json": {
                example: {
                  mensagem: "Senha alterada com sucesso"
                }
              }
            }
          },
          "400": {
            description: "Dados inválidos ou código inválido ou expirado"
          },
          "500": {
            description: "Erro interno do servidor"
          }
        }
      }
    }
  }
};

export { swaggerUi };