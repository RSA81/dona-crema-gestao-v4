# Dona Crema — V4.1 | Códigos de barras

Atualização cumulativa da V4.0. Não crie nova planilha, projeto, conta, senha ou chave de integração. Preserve as três variáveis do Netlify. A V4.0 deve estar conectada e funcionando. Se ainda não estiver, conclua a configuração original descrita em LEIA-ME.md (a senha precisa de 16 caracteres ou mais).

## Atualizar o conector
1. Faça backup da planilha e do código atual. Abra a planilha de produção > Extensões > Apps Script.
2. Substitua integralmente o conteúdo de Código.gs pelo arquivo apps-script/Code.gs deste pacote e salve. Não altere o Index.html antigo.
3. Clique em Implantar > Gerenciar implantações > selecione o conector V4 existente > lápis > Nova versão > Implantar. Mantenha Executar como Eu e Quem pode acessar: Qualquer pessoa, exclusivamente para o conector protegido pela assinatura V4. Não publique versões antigas com essa permissão. A URL /exec deve permanecer igual. Não execute setup nem prepararV4 se a V4.0 já estava configurada.

## Atualizar GitHub e Netlify
4. No repositório privado V4 existente, substitua os arquivos pelos correspondentes deste pacote, mantendo os diretórios na raiz. Se preferir atualizar apenas os arquivos alterados, a lista é: apps-script/Code.gs, netlify/functions/api.js, public/index.html, public/app.js, public/barcode.js (novo), public/mobile.css, public/sw.js e netlify.toml. Os testes e manuais são opcionais no deploy.
5. Confirme o commit na branch de produção. No Netlify, confira o deploy automático ou acione Trigger deploy. Mantenha o projeto existente e DC_CONNECTOR_URL, DC_CONNECTOR_KEY e DC_ADMIN_PASSWORD. Não publique por Netlify Drop, pois o projeto utiliza Functions.
6. Abra o mesmo endereço do PWA. Atualize a página; se ainda mostrar 4.0, feche todas as janelas do aplicativo e abra novamente com internet. No computador, Ctrl+F5. Confira se aparece 4.1. A versão do cache está atualizada.

## Usar o gerador
- Na tela inicial, escolha Códigos de barras (também disponível em Preços). O filtro começa em 250 ml; Todos permite outras capacidades.
- Escolha um produto ativo pelo SKU, linha e sabor. Clique em Gerar código permanente. A aba `Codigos barras` é criada automaticamente na primeira geração bem-sucedida. Não há alterações nas tabelas de custos ou de pedidos.
- O sistema registra um número de dez dígitos Code 128 por SKU, iniciando em 2500000001 em uma base vazia. Não use exemplos como códigos reais antes de registrá-los. Não altere/reutilize um SKU já emitido para outro produto, nem edite/exclua códigos da aba. Guarde o backup do cadastro para manter os números após futuras migrações.
- Baixe SVG (preferível para gráfica, largura nominal 36,3 mm) ou PNG. Para imprimir etiquetas com nome e código, informe a quantidade (1–180) e use Imprimir / salvar PDF A4. Layout de 50 x 40 mm, até 18 etiquetas por página, com espaçamento de 2 mm, sem correspondência garantida a folhas adesivas pré-cortadas. Configure A4, escala 100%, sem cabeçalhos/rodapés. Não recorte as margens brancas do código. No celular, a opção PDF depende do navegador e do serviço de impressão do aparelho; use computador se indisponível.
- Em Consultar pelo código, digite ou use um leitor USB/Bluetooth configurado como teclado. Localize e adicione ao pedido em edição. Confira cliente, quantidade e preço aprovado. O scanner/câmera do celular não foi implementado nesta versão.

## Testar no mercadinho antes de imprimir em quantidade
O número é interno e não tem exclusividade global; não é GTIN/EAN oficial e não codifica preço. O responsável pelo caixa deve cadastrá-lo no campo de código interno, com o nome e preço do produto. Confirme que o PDV aceita Code 128 numérico de dez dígitos, não possui outro produto com esse número e não exige GTIN oficial. Teste em etiqueta real, inclusive após congelamento. Se o estabelecimento exigir GTIN/EAN comercial, use um GTIN legítimo atribuído ao produto, não converta o código interno em EAN.

## Validação e limitações
Validados localmente: sintaxe, regras anteriores de preço e cartão, autenticação e proxy simulados, checksum Code 128 C, sequência, leitura de PNG, fluxo mobile 390 px com dados simulados, inclusão no pedido e impressão de 19 etiquetas em duas páginas com decodificação individual. Não foi feita a publicação real no Netlify, gravação no Google Sheets real ou teste em scanner físico/mercadinho. Os limites e requisitos de autenticação da V4.0 permanecem. O módulo não automatiza estoque nem consignação e não adiciona cadastro de GTIN nesta atualização.
