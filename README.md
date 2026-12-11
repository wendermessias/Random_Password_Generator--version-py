# Gerador de Senhas

Aplicativo de portfólio em Python, Streamlit, HTML, CSS e JavaScript. A interface oferece geração de senhas aleatórias, frases-senha e PINs. Os valores secretos são gerados no navegador com a Web Crypto API e não são enviados ao Python, a uma API ou a um serviço de compartilhamento.

## Recursos

- **Senha aleatória:** comprimento de 8 a 64 caracteres, presets de compatibilidade e personalização de categorias.
- **Frase-senha:** combinação de palavras de uma lista local, com separador, capitalização e número opcional.
- **PIN:** de 4 a 12 dígitos, com opção de não repetir números.
- Inclui pelo menos um caractere de cada categoria selecionada nas senhas aleatórias.
- Permite excluir caracteres ambíguos e impedir repetições quando a combinação escolhida comporta o comprimento pedido.
- Permite mostrar/ocultar, copiar e gerar novamente. Não mantém histórico nem grava senhas no navegador.
- Exibe uma estimativa explicada de entropia, sem enviar o segredo para fora do navegador.
- Interface em duas áreas: opções à esquerda e resultado sempre visível à direita; no celular, os painéis ficam empilhados.
- Interface responsiva em português, com título e descrição centralizados em telas estreitas.
- Assinatura Messias.Dev no rodapé com a frase “Código, proteção e confiança.” e contato por e-mail.

## Requisitos

- Python 3.10 ou superior
- Node.js 18 ou superior para executar os testes de lógica

## Executar localmente

Na pasta do projeto:

```bash
python -m venv .venv
```

Ative o ambiente e instale a dependência:

```bash
python -m pip install -r requirements.txt
streamlit run app.py
```

## Testes

```bash
node --test tests/password-tools.test.cjs
```

## Privacidade e limites

A senha é criada dentro do componente do navegador com `crypto.getRandomValues`. O componente não envia o valor ao servidor Streamlit, não usa links de compartilhamento e não salva histórico. O navegador precisa oferecer a Web Crypto API; `localhost` e páginas HTTPS são contextos seguros aceitos pelos navegadores modernos.

A estimativa de força é aproximada e depende das opções escolhidas. Frases-senha usam uma lista local de palavras e exibem a entropia teórica baseada no tamanho dessa lista.

## Estrutura

- `app.py`: carrega o componente no Streamlit.
- `web/index.html`: interface, controles e painel permanente de resultado.
- `web/app.css`: estilos responsivos.
- `web/password-tools.js`: geradores executados no navegador.
- `web/assinatura-messias-dev.svg`: arte da assinatura exibida no rodapé junto da frase e do contato.
- `tests/password-tools.test.cjs`: testes automatizados da lógica.

Desenvolvido por Wender Messias.
