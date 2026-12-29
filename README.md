# n8n em português do Brasil

Traduz a interface do [n8n](https://github.com/n8n-io/n8n) para pt-BR a partir da **imagem oficial** que você já usa. Você gera a imagem no seu próprio servidor; este repositório não distribui o n8n.

A tradução altera só os textos da interface. Banco, credenciais e workflows não são modificados.

> Projeto da comunidade, sem vínculo com a n8n GmbH nem endosso dela.

## Versões

| n8n | Cobertura dos textos da interface | Teste |
| --- | --- | --- |
| 3.6.8 | 100% | Imagem gerada e n8n em execução |
| 3.7.x | 100% na interface 3.7.3 | Só a aplicação da tradução |
| 2.50.x | cerca de 97% | n8n 2.50.20 em execução |

Em outras versões, os textos que mudaram ficam em inglês. O build falha se menos de 70% do dicionário for aplicado.

## Instalação

Faça antes um backup do banco, da pasta `.n8n` e da `N8N_ENCRYPTION_KEY`.

```bash
docker exec <container> n8n --version      # descubra a sua versão
git clone https://github.com/gustavobaptista2508/n8n-pt-br.git
cd n8n-pt-br
docker build --build-arg N8N_VERSION=3.6.8 -t n8n-pt-br:3.6.8 .
```

No `docker-compose.yml`, troque a imagem e recrie o serviço:

```yaml
image: n8n-pt-br:3.6.8
```

```bash
docker compose up -d
```

No navegador, use **Ctrl+Shift+R** para descartar os arquivos em cache. Não é preciso definir `N8N_DEFAULT_LOCALE`.

**Para desfazer**, volte a linha `image:` para a imagem oficial da mesma versão.

### Erro `429 Too Many Requests`

É o limite de downloads do registro. Use a imagem que já está no servidor:

```bash
docker tag "$(docker inspect <container> --format '{{.Image}}')" n8n-oficial:3.6.8
docker build --build-arg N8N_IMAGE=n8n-oficial --build-arg N8N_VERSION=3.6.8 -t n8n-pt-br:3.6.8 .
```

## Limitações

- Nomes, descrições e parâmetros dos nós, mensagens do backend e formatos de data continuam em inglês.
- A tradução é automática, com ajustes para pt-BR, e ainda não teve revisão humana completa. Correções são bem-vindas.
- Cada atualização do n8n exige um novo build.

## Como contribuir

**Corrigir um texto:** procure a frase em `pt-BR.json`, ajuste a tradução e abra um pull request. Mantenha os `{placeholders}` e as tags HTML. O código de 12 caracteres identifica o texto original em inglês e não deve ser alterado.

**Completar uma versão** (Node.js 22+):

```bash
node dicionario.mjs faltantes 3.7.6 > faltantes.json
# preencha os campos "pt" e depois:
node dicionario.mjs adicionar faltantes.json
```

O comando não lista os poucos textos dos componentes visuais (`design-system`).

Se não quiser mexer no código, abra uma issue com o print e a sugestão.

## Licença e créditos

O código e as traduções deste repositório estão sob a [licença MIT](LICENSE). As traduções partiram do projeto [malonzhao/n8n-i18n](https://github.com/malonzhao/n8n-i18n) (MIT).

O n8n tem licença própria, a [Sustainable Use License](https://github.com/n8n-io/n8n/blob/master/LICENSE.md), que também vale para a imagem que você gerar. "n8n" é marca da n8n GmbH.
