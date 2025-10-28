# BRL Exchange Rate

Projeto Angular simples para consultar o câmbio do Real brasileiro (BRL) em relação a outras moedas usando a API da Action Labs.

## Requisitos
- Node.js 18+
- NPM (instalado junto com o Node)

## Como usar
```bash
npm install
npm start
```
Acesse http://localhost:4200/ e informe um código de moeda de três letras (ex.: USD, EUR).

Para gerar o build de produção:
```bash
npm run build
```
Os arquivos ficam em `dist/brl-exchange`.

## Layout (Figma)
Link do Figma: https://www.figma.com/file/hcwecJTI3KNnvy5LiFuYLi/BRL-Exchange-Rate

## API
- Base: https://api-brl-exchange.actionlabs.com.br/api/1.0/open
- API Key usada: `RVZG0GHEV2KORLNA`
- Endpoints principais:
  - `/currentExchangeRate?apiKey=<key>&from_symbol={MOEDA}&to_symbol=BRL`
  - `/dailyExchangeRate?apiKey=<key>&from_symbol={MOEDA}&to_symbol=BRL`

## Estrutura do código
- `src/app/app.component.*`: tela principal.
- `src/app/services/exchange-rate.service.ts`: chamadas HTTP.
- `src/app/models/exchange-rate.model.ts`: tipos das respostas da API.
