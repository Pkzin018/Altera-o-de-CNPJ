# Alteração cadastral VSM

A página pública envia JSON por POST simples à implantação corporativa do Apps Script. A prévia privada (doGet) simula o envio. O histórico guarda apenas data, protocolo e estado. ENVIADO indica aceite pelo serviço de e-mail. Em VERIFICAR ENVIO ou EM PROCESSAMENTO, conferir a caixa pelo protocolo antes de qualquer intervenção.

## Testar

Use Node 24 e rode `node test.cjs`. O teste usa substitutos locais sem enviar e-mails. No editor Google, executar testar para criar a planilha de simulação e verificar a duplicidade. A planilha é privada e separada da de produção.

## Antes de integrar à main

1. Usar projeto e conta autorizados pela VSM. Copiar Codigo.gs, autorizar Planilhas e envio de e-mail e executar testar.
2. Configurar proteção contra abuso e limites antes de expor o endpoint público. A isca _honey não impede chamadas automatizadas diretas.
3. Configurar a propriedade de script PRODUCAO como ATIVA somente no projeto corporativo aprovado. Implantar como app da Web executado pelo proprietário com acesso do público pretendido. Usar a URL /exec em endpoint no index.html.
4. Validar no navegador uma submissão fictícia, a leitura da resposta após redirecionamento, o e-mail, a confirmação e a linha única no histórico. Não publicar com endpoint vazio. Para desativar o recebimento, remover a propriedade PRODUCAO.

A chave fica em sessionStorage até a confirmação. A deduplicação vale para tentativas com a mesma chave. Outra aba ou nova sessão pode gerar outra chave. O protocolo não comprova aprovação da alteração cadastral.