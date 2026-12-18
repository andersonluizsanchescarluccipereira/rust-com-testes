# Rust Engineering Lab

Aprenda Rust com testes, arquitetura e projetos de backend. Conteúdo original em português para quem já programa, especialmente em Java e C#/.NET. Inspirado na abordagem de aprendizagem orientada a testes de [Learn Go with Tests](https://quii.gitbook.io/learn-go-with-tests/) e da [tradução em português](https://larien.gitbook.io/aprenda-go-com-testes), sem reutilizar seu conteúdo.

## O que contém

- 29 capítulos agrupados em 7 módulos: fundamentos, modelo de memória, modelagem e APIs, qualidade, concorrência, arquitetura e projeto final.
- 26 laboratórios Rust independentes, com testes unitários e um teste de integração do crate; projeto adicional Axum/Tokio com testes HTTP e async.
- Comparações com Java/JVM e C#/.NET, exercícios, referências e uma trilha de evolução orientada a produção.
- Site responsivo, busca local, tema claro/escuro e progresso armazenado no navegador.

## Rodando o site

Node.js 20+ (22 recomendado). Sem dependências de npm e sem banco de dados.

```bash
npm test
npm run dev
```

Acesse http://localhost:4173. Para gerar os arquivos estáticos: `npm run build`. O resultado vai para `dist/`.

## Publicar na Vercel

1. Descompacte o ZIP e entre na pasta `rust-engineering-lab`.
2. Crie um repositório vazio no GitHub (exemplo: `rust-engineering-lab`).
3. Execute:

```bash
git init
git add .
git commit -m "Inicia trilha Rust Engineering Lab"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/rust-engineering-lab.git
git push -u origin main
```

4. No painel Vercel, importe o repositório. A raiz deve conter `package.json` e `vercel.json`. A configuração incluída determina build `npm run build` e saída `dist`.
5. Faça Deploy. Os próximos pushes atualizam a página conforme a configuração da Vercel.

A Vercel hospeda **somente o site de estudo**, não a API de pagamentos. O site não executa código Rust remotamente e não precisa de banco. O progresso fica no navegador, sem conta ou sincronização entre dispositivos.

## Executando os exemplos Rust

Instale a versão estável do Rust via https://rustup.rs/ (edição 2024 requer Rust 1.85+). O projeto usa a edição 2024 e recomenda a toolchain stable recente; dependências externas podem elevar os requisitos de versão.

```bash
cargo test --manifest-path labs/Cargo.toml
cargo test --manifest-path projects/payment-api/Cargo.toml
cargo run --manifest-path projects/payment-api/Cargo.toml
```

Em outro terminal:

```bash
curl http://127.0.0.1:3000/health
curl -X POST http://127.0.0.1:3000/payments \
  -H 'Content-Type: application/json' \
  -d '{"key":"lab-1","amount_cents":100}'
```

A API é exclusivamente didática, com estado em memória e sem autenticação. Não simula liquidação real. A API deve ser executada localmente; para produção seriam necessárias persistência transacional, segurança, autorização e observabilidade.

## Organização

```text
content/lessons.json    Conteúdo editorial e desafios
labs/                  Crate Rust sem dependências externas
projects/payment-api/  Projeto Axum/Tokio
site/                  HTML, CSS e JS
scripts/               Build, dev server e testes de integridade
.github/workflows/     Validação no GitHub Actions
```

## Como contribuir

1. Altere o exemplo em `labs/src/` e o campo `code` do capítulo correspondente em `content/lessons.json` para manter o conteúdo em sincronia. Os dois exemplos do projeto Axum são lidos diretamente dos respectivos arquivos Rust pelo build.
2. Escreva o teste antes da implementação e adicione casos de fronteira.
3. Rode `npm test`, `npm run build` e as duas suítes Rust. Rode também `cargo fmt` e `cargo clippy` conforme necessário (sincronize a formatação dos exemplos com o JSON).
4. Explique decisões e referências técnicas na PR. Evite estimativas de performance sem benchmark reproduzível.

## Estado desta entrega

O build estático, o servidor HTTP, a integridade dos capítulos e a lógica de navegação/busca/progresso (DOM simulado) foram validados com Node. A verificação visual em navegador real não pôde ser concluída porque o binário do Chromium não estava disponível. A máquina de geração não possui Rust/Cargo: os testes Rust e as dependências da API ainda precisam ser compilados e executados localmente ou no workflow de CI. Os próximos projetos descritos no site são roteiros de desafio, não aplicações concluídas. Não foram medidos benchmarks entre Java, .NET e Rust. Revise os exemplos, a autoria e a licença antes da publicação pública.

## Referências

- [The Rust Book](https://doc.rust-lang.org/book/)
- [Cargo Book](https://doc.rust-lang.org/cargo/)
- [Tokio](https://tokio.rs/tokio/tutorial)
- [Axum](https://docs.rs/axum/latest/axum/)
- [Java Virtual Threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)
- [Introdução ao .NET](https://learn.microsoft.com/en-us/dotnet/core/introduction)

## Licença

Sugestão para publicação: MIT para o código e CC BY 4.0 para o conteúdo didático, após sua revisão e decisão. Nenhuma licença pública foi escolhida em seu nome nesta entrega.
