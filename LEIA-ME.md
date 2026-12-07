# Atualização V4.2

Para atualizar uma implantação existente da V4.0 ou V4.1, siga **ATUALIZACAO-V4.2.md**. As instruções abaixo correspondem à instalação inicial V4; não refaça essa instalação se já estiver funcionando.

# Atualização V4.1

**Se já utiliza a V4.0, siga primeiro `ATUALIZACAO-V4.1.md`.** As instruções abaixo são a referência da implantação inicial V4.0; as três variáveis permanecem iguais.

# Dona Crema — Gestão Comercial V4.0

**Implantação sem Google Cloud, Supabase, Node instalado no computador ou nova planilha.** O Netlify hospeda o aplicativo (não redireciona). O Apps Script existente funciona exclusivamente como conector autenticado. O acesso é administrativo, com uma senha forte. Os dados permanecem na planilha privada.

## Antes de começar

1. Faça uma cópia de segurança da planilha real. Não importe a planilha GUIA preenchida com vendas fictícias para a produção.
2. Guarde uma cópia do código anterior. Não apague nenhum registro. Trabalhe na conta Google proprietária do projeto existente. O e-mail do Netlify pode ser diferente.
3. Extraia o ZIP. A pasta `Dona_Crema_V4` tem os diretórios `public`, `netlify/functions`, `apps-script`, `tests`, o `netlify.toml` e este manual.

## 1 — Atualizar o conector (uma única vez)

1. Na planilha real, abra **Extensões > Apps Script**. No projeto existente, abra `Código.gs` (ou `Code.gs`).
2. Substitua integralmente seu conteúdo pelo arquivo `apps-script/Code.gs` deste ZIP. Ele é ASCII com escapes Unicode e não sofre com o problema anterior de acentos ao copiar. Não adicione um segundo arquivo `.gs` duplicando funções. O antigo `Index.html` não é usado e pode ser mantido. Salve.
3. Selecione a função **prepararV4** no menu de funções e clique em Executar. Autorize o projeto se solicitado. Essa função confere a vinculação e os cabeçalhos do esquema V2.2 e reaproveita a configuração. Só executa o setup antigo se detectar que ainda não foi configurado. Não use `setup` isoladamente.
4. Abra o registro de execução. Copie **apenas o valor** (64 caracteres) depois de `DC_CONNECTOR_KEY = `. É uma chave privada gerada pelo próprio Apps Script; não é sua senha de acesso. Não envie a chave por chat, não coloque no GitHub e não compartilhe a captura que a contenha. Ela será usada no Netlify. Reexecutar prepararV4 mantém a chave existente.
5. Clique em **Implantar > Nova implantação > Aplicativo da Web**. Descrição `Dona Crema — Conector V4`. **Executar como: Eu. Quem pode acessar: Qualquer pessoa** (inclusive sem login Google). Essa opção é necessária para o Netlify, que não tem sua sessão Google, chamar o conector. Use-a SOMENTE depois de colocar o Code.gs V4 e executar prepararV4. A V4 só processa requisições POST assinadas por HMAC com a chave privada; GET não retorna dados. Mantenha o acesso geral da planilha como Restrito. Se sua organização não permite acesso anônimo a web apps, pare e não tente contornar a política.
6. Copie a URL do **Aplicativo da Web** terminada em `/exec`, integralmente uma única vez. Não use URL de biblioteca, ID isolado, `/dev`, nem duplique o prefixo.
7. Abra a URL `/exec` no navegador: deve aparecer JSON parecido com `{"ok":true,"service":"Dona Crema V4","message":"Conector ativo. Dados exigem autenticacao."}`. Isso é o comportamento correto, não é o sistema comercial. A interface só existe no Netlify. A URL não precisa de login Google, mas nenhuma leitura/gravação é liberada sem assinatura válida.

A implantação anterior privada pode ficar preservada para retorno. Não use as duas versões para gravar simultaneamente. Quando confirmar a V4, arquive as antigas se não forem mais usadas.

## 2 — Publicar pelo GitHub

1. Acesse https://github.com/new e crie um repositório privado, por exemplo `dona-crema-gestao-v4`.
2. Envie **o conteúdo** da pasta extraída `Dona_Crema_V4` para a raiz do repositório, preservando subpastas. Use GitHub Desktop se preferir (não exige terminal). O `netlify.toml` precisa ficar na raiz, e não dentro de outra pasta.
3. Não envie credenciais, arquivo JSON, planilha, senhas ou `.env`. Nenhuma chave vem embutida no ZIP.

Estrutura:
```
netlify.toml
public/index.html
public/app.js
public/mobile.css
public/sw.js
public/manifest.webmanifest
public/icon-192.png
public/icon-512.png
netlify/functions/api.js
apps-script/Code.gs
tests/validacao.cjs
LEIA-ME.md
```

## 3 — Netlify

1. No Netlify, use **Add new project > Import an existing project > GitHub** e escolha o repositório privado. Se preferir aproveitar o projeto de gestão anterior, conecte-o ao novo repositório nas configurações de build/deploy. Não use o projeto do catálogo público.
2. O arquivo `netlify.toml` configura a publicação: Base directory vazio; Branch main; Build command `node --check public/app.js && node --check netlify/functions/api.js`; Publish directory `public`; Functions directory `netlify/functions`. Não use `_redirects` antigo. Não use Netlify Drop para este pacote: ele não prepara a função de servidor pelo fluxo de build aqui previsto.
3. Em **Project configuration > Environment variables**, adicione os três nomes abaixo, com escopo Functions (ou All scopes quando não houver escolha de escopo). Marque os valores como secretos quando a interface permitir. Use contexto Production; não divulgue credenciais em deploys de teste públicos.

| Nome exato | Valor |
|---|---|
| `DC_CONNECTOR_URL` | URL /exec inteira do conector V4 |
| `DC_CONNECTOR_KEY` | 64 caracteres copiados do registro de prepararV4 |
| `DC_ADMIN_PASSWORD` | Senha sua, única e forte, com pelo menos 16 caracteres; preferencialmente 24+ caracteres aleatórios gerados por um gerenciador de senhas. Não reutilize senha Google. |

4. Abra Deploys > Trigger deploy > Deploy site. Aguarde o status Published. A função `api` deve aparecer na seção Functions. Se o deploy ocorreu antes das variáveis, faça novo deploy.
5. Abra a URL HTTPS pública do projeto em uma aba normal (não a prévia embutida, que é bloqueada por proteção contra iframes). Entre com a senha DC_ADMIN_PASSWORD. Não é necessário fazer login no Google nesse navegador.
6. O painel deve carregar os dados reais. Personalize o nome do site para `dona-crema-gestao` se estiver disponível. Se o nome ainda estiver ocupado pelo projeto anterior, teste o novo site antes de renomear os dois ou conectar o projeto antigo ao GitHub. O endereço escolhido precisa estar disponível. Não existe mais redirecionamento para Google.

## 4 — Instalação no celular

1. Abra o endereço **HTTPS do Netlify**, não a URL do Apps Script.
2. Android: use Chrome > menu de três pontos > Instalar aplicativo ou Adicionar à tela inicial. Também há botão Instalar no cabeçalho; quando o navegador não disponibilizar o evento de instalação, o botão mostra as instruções manuais.
3. iPhone: abra pelo Safari > Compartilhar > Adicionar à Tela de Início (ative Abrir como app, se disponível).
4. Abra pelo ícone Dona Crema. O modo standalone remove a barra normal de endereços quando suportado. O botão `A+` alterna tamanho normal (16px), grande (18px, padrão) e extragrande (21px) para campos e corpo; títulos são maiores e controles compactos têm medidas próprias. O ajuste é salvo no dispositivo. O zoom do navegador não é bloqueado.
5. Se já adicionou um atalho antigo do Apps Script/Netlify de redirecionamento, remova o atalho antigo e instale pelo novo endereço.

O PWA guarda apenas os arquivos estáticos, não os dados comerciais. Internet é necessária para consultar, registrar e emitir PDF. A sessão expira em 8 horas; use Sair ao terminar em um dispositivo compartilhado.

## 5 — Preços aprovados: a correção

O código anterior lia exclusivamente `Tabela vendas`. Essa aba contém fórmulas que ocultam registros quando `Precificacao!R` não é Aprovado, `S` não é OK, ou a vigência está fora do período. A V4 consulta diretamente a fonte `Precificacao`, mantendo as condições de aprovação, e retorna apenas os preços comerciais válidos. Não retorna custo, margem ou ficha técnica. Assim, uma fórmula ausente na aba de publicação não impede um preço válido de ser encontrado, mas um preço inválido continua bloqueado.

No arquivo TESTE enviado, PREC0001 (SKU PROD001 / PERF002) tinha quantidade máxima zero, preço aprovado e vigência vazios e conferência REVISAR. Na cópia GUIA, a mesma linha estava validada com R$ 15,00 ilustrativos, mínimo 1, máximo vazio, vigência 01/12/2026 e Aprovado/OK. Não é possível afirmar que os registros atuais da planilha on-line ainda estejam assim.

Na aba `Precificacao`, a partir da linha 6:
- A: Preço ID único; B: SKU ativo; C: Perfil ID igual ao do cliente; D: faixa; E: mínimo inteiro positivo; F: máximo >= mínimo ou vazio (não digite zero).
- M: preço aprovado positivo (não confundir com L, preço sugerido); P: início de vigência, como data; Q: fim ou vazio; R: Aprovado; S: conferência calculada OK. Se REVISAR, confira custo de produto, margem desejada e demais regras da fórmula. Não sobrescreva S para forçar aprovação.
- O produto deve estar ativo e com custo conferido para registrar pedido. A proposta não cria dívida.

No app: selecione cliente, produto e quantidade por período. O perfil do cliente aparece na seleção. Se houver uma única faixa válida, ela é escolhida automaticamente. Quando houver várias, escolha a desejada. Se não houver preço, a mensagem aponta o motivo e a linha de Precificacao quando disponível. Em Preços, a lista também mostra as pendências de publicação. Use Atualizar preços diretamente em Pedidos ou Preços depois de corrigir a planilha; revise os itens antes de salvar. O servidor revalida o preço no momento da gravação.

## 6 — Checklist antes de uso real

- Conector /exec responde apenas JSON de saúde sem dados.
- Netlify abre login; senha incorreta não dá acesso; login correto carrega os cadastros.
- No celular, instalação pelo ícone e ajuste de fonte; verificar se a tela não exige rolagem horizontal.
- Teste cliente com perfil correspondente a SKU e preço aprovado; quantidade dentro da faixa. Teste uma faixa inválida e leia a explicação.
- Gere uma proposta de teste e PDF, confirme que não gerou cobrança. Depois confirme pedido, cartão 5%, mudança para Pix antes de receber, recebimento parcial e saldo anterior separado no próximo pedido.
- Valide as abas Documentos comerciais, Itens documentos, Pedidos, Itens pedido, Pagamentos, Entregas e Saldos emissão. Use uma base de teste para testes de gravação se não quiser registros fictícios na produção; não execute setup na planilha errada. Para mudar de planilha, use um projeto Apps Script vinculado à cópia e configure o conector de teste separadamente.

## 7 — Erros comuns

| Sintoma | Ação |
|---|---|
| Google Drive não abre | Não use a URL antiga de redirecionamento; confira a URL /exec do conector e a URL Netlify separadamente. |
| Configurar três variáveis | Confira os nomes, valores e escopo; novo deploy. |
| Google não retornou dados | Confira se o conector V4 foi implantado para Qualquer pessoa e se está usando /exec correto. |
| Acesso negado | Confira se a chave do Netlify é exatamente a gerada pelo prepararV4 no mesmo projeto. |
| Sem preço | Confira diagnóstico na tela e a aba Precificacao; atualize os preços. |
| PDF demorou ou falhou | Confira se o pedido já consta no Histórico. Reemita o PDF por lá; não emita outro pedido. |
| Login funciona, mas dados não carregam | Verifique os logs das Functions e Execuções do Apps Script. Não compartilhe a chave nem senhas. |

## 8 — Validação e limitações

Sintaxe do backend/frontend validada com Node. Testes `node tests/validacao.cjs` aprovados para seleção de preços, bloqueios, datas, cartão/Pix, sessão, HMAC e proxy simulado. A interface foi renderizada em Chromium a 390 px com respostas de API simuladas: login, preço automático, mudança de perfil, cartão/Pix, saldo anterior e fonte extragrande, sem overflow horizontal no pedido testado. Não foi realizado deploy real, teste de instalação em aparelho físico, execução real do Apps Script, autenticação real no Netlify nem geração real de PDF. O ambiente não permitiu navegação de rede no teste Chromium; foi usada renderização local com scripts e CSS e API simulada. Os arquivos de PWA foram preparados, mas a oferta de instalação depende do navegador e do deploy HTTPS.

A V4 preserva as rotinas comerciais anteriores (pedidos/propostas, PDFs via Google Docs, recebimentos por pedido, alteração de pagamento antes de receber, clientes e condições, status de entrega), sem transformar a planilha em banco transacional. Continua limitada a 119 linhas nas abas legadas; recorrência calcula quantidade, mas não cria futuras entregas automaticamente; não há multiusuário, perfis de vendedores separados, quitação conjunta, estoque/consignação integral automatizada, nem limitação persistente de tentativas de senha. Use senha forte e exclusiva; não compartilhe login. A integração utiliza autenticação por assinatura, janela de validade e cache de nonce, não equivale a auditoria independente de segurança nem garantia absoluta de idempotência. Se houver timeout, verifique o histórico antes de repetir uma gravação. O Netlify e Apps Script têm limites de execução e quotas próprios.

Referências oficiais:
- https://developers.google.com/apps-script/guides/web?hl=pt-br
- https://developers.google.com/apps-script/guides/content?hl=pt-br
- https://docs.netlify.com/start/quickstarts/deploy-from-repository/
- https://docs.netlify.com/build/functions/environment-variables/
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
