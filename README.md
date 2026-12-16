# Alteração cadastral VSM

Publicar como Worker com Static Assets a partir da raiz. O HTML isolado não envia dados. Mantenha a versão anterior até validar em ambiente de teste.

1. Em Email Service, habilite um domínio ou subdomínio de envio autorizado e valide o DNS. Verifique cadastro@vsm.com.br como destino. Preserve os registros MX do correio corporativo.
2. Crie um widget Turnstile para o host de publicação. Configure no Worker os segredos SITE_KEY (chave pública do widget), TURNSTILE_SECRET (chave privada) e EMAIL_FROM (endereço do domínio habilitado). Use npx wrangler secret put NOME para cada valor. Não versione credenciais.
3. Rode node test.mjs com Node 22.12+ e npx wrangler deploy na conta autorizada. Confira /api/config. Sem configuração completa a API retorna 503.
4. Valide com dados fictícios e confira o protocolo no e-mail recebido antes de divulgar a URL. A aceitação pelo provedor não garante a entrega. Em caso de resposta incerta, confira a caixa antes de repetir.

O Worker não grava histórico. O protocolo identifica o e-mail. Os testes simulam Turnstile e envio.