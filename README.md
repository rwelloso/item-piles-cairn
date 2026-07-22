# Item Piles: Cairn

Módulo de compatibilidade que ensina o [Item Piles](https://github.com/fantasycalendar/FoundryVTT-ItemPiles)
a entender o sistema [Cairn](https://github.com/yochaigal/Cairn-FoundryVTT) no Foundry VTT.

Desde a versão 3.x, o Item Piles não vem mais com suporte embutido a mais de 30
sistemas — cada sistema precisa de um "perfil" próprio, registrado via
`game.itempiles.API.addSystemIntegration()`. O Cairn não tinha esse perfil
publicado, então este módulo cria um.

## O que ele faz

Ele mapeia os seguintes conceitos do Cairn para o que o Item Piles espera:

| Conceito do Item Piles | Campo no Cairn                | Observação |
|---|---|---|
| Ator padrão da pile | `character` | É o único tipo do Cairn que já tem o campo `gold` no `template.json`. |
| Quantidade do item | `system.quantity` | Definido no template `universal`, usado por `item`, `weapon`, `armor`, `spellbook` e `object`. |
| Preço do item | `system.cost` | Também vem do template `universal`. |
| Moeda | `system.gold` (atributo numérico no ator) | Cairn usa uma moeda única ("ouro"), não itens de moeda. |
| Tipo de arma / armadura | `weapon` / `armor` | Usado apenas para o item padrão sugerido em algumas UIs do Item Piles. |

Talentos/traços de personagem ficam em `system.features` (um array no próprio
ator), não são Items, então nunca aparecem no inventário de uma pile — não foi
necessário nenhum filtro para isso.

### Item "Fatigue" / "Fadiga" bloqueado

O Cairn tem um item especial de fadiga (criado pelo botão "+" na ficha para
representar sobrecarga de ouro/itens). Ele é tecnicamente um Item comum do tipo
`item`, então por padrão poderia ser pego/negociado como qualquer outro item de
uma pile — o que não faz sentido. `ITEM_FILTERS` agora bloqueia esse item pelo
nome, usando `game.i18n.localize("CAIRN.Fatigue")` em vez de um texto fixo, para
que o bloqueio funcione automaticamente seja qual for o idioma do seu mundo
(inglês "Fatigue", português "Fadiga", etc.) sem precisar editar o código.

### Itens com "usos" (uses/max) e texto adicionado não se perdem mais

Por padrão, o Item Piles empilha (soma a quantidade e descarta o resto) qualquer
par de itens que considere "iguais" — e, sem configuração extra, ele só compara
`name` e `type`. Isso significa que, ao pegar um item de uma pile que já existe
no inventário do novo dono, apenas a quantidade seria somada e os demais dados
daquele item específico (usos restantes, texto/descrição customizada) seriam
descartados.

Para evitar isso, `ITEM_SIMILARITIES` agora também compara:

- `system.uses.value` e `system.uses.max` — cargas/usos restantes do item;
- `system.description` — qualquer texto/anotação adicionado ao item.

Na prática: dois itens só são tratados como "o mesmo item" (e apenas empilhados)
se, além do nome e tipo, tiverem exatamente os mesmos usos e a mesma descrição.
Caso contrário, o item chega ao novo dono como uma entrada própria e separada,
com seus usos e seu texto intactos — a mesma forma como qualquer texto
adicionado ao item já era preservado ao criar um item novo.

Para **ver** os usos e a descrição de um item dentro da UI do Item Piles, clique
no nome do item na lista (isso abre a ficha real do item do Cairn, que já exibe
"Usos X/Y" quando `system.uses.max` é maior que zero, e a descrição). A lista
compacta da pile só mostra o nome e a quantidade empilhada por padrão — esse é
um comportamento da interface do próprio Item Piles, não configurável pelo
perfil de sistema.

### Nome da moeda também acompanha o idioma

O nome/abreviação da moeda ("Gold"/"Ouro") usa
`game.i18n.localize("CAIRN.Gold")` — a mesma chave que o próprio Cairn usa
para rotular o campo de ouro na ficha de personagem. Antes disso, o nome
"Gold" estava fixo no código; agora ele muda junto com o idioma do Foundry,
igual ao resto da interface do Item Piles.

## Instalação

Este módulo agora **declara suas dependências no manifesto**
(`relationships.requires`), então o próprio Foundry cuida de buscá-las: ao
instalar `Item Piles: Cairn` pela URL de manifesto, o Foundry detecta que
faltam `socketlib`, `lib-wrapper` e `Item Piles`, e oferece instalar todos de
uma vez, antes mesmo de você entrar no mundo.

### Opção A — via manifesto (recomendada)

Repositório: https://github.com/rwelloso/item-piles-cairn

1. No Foundry, vá em **Configurar Módulos** → **Instalar Módulo**.
2. Cole no campo de manifesto:
   ```
   https://github.com/rwelloso/item-piles-cairn/releases/latest/download/module.json
   ```
3. Clique em **Instalar**. Se o Foundry mostrar um aviso de "dependências
   adicionais" (`socketlib`, `lib-wrapper`, `Item Piles`), clique para
   instalar todas.
4. O sistema **Cairn** continua precisando ser instalado à parte (ele não é
   um módulo, é um sistema de jogo) — isso o Foundry não busca sozinho.

Atualizações futuras aparecem automaticamente na lista de módulos, como
qualquer outro módulo instalado dessa forma.

### Opção B — copiando a pasta manualmente

1. Baixe e extraia o conteúdo deste pacote para
   `[sua pasta de dados do Foundry]/Data/modules/item-piles-cairn/`
   (a pasta deve se chamar exatamente `item-piles-cairn`).
2. Reinicie o Foundry (ou atualize a lista de módulos).
3. Instale manualmente, cada um pela sua própria URL de manifesto ou pelo
   Package Manager do Foundry: `socketlib`, `lib-wrapper` e `Item Piles`.

### Depois de instalar (qualquer uma das opções)

No seu mundo, vá em **Configurar Módulos** e ative:
- `socketlib`
- `lib-wrapper`
- `Item Piles`
- `Item Piles: Cairn`

Recarregue o mundo. A partir daí, arrastar um item de uma ficha para a cena
vai criar uma pile usando os campos corretos do Cairn (quantidade, custo e
ouro).

## Testando

- Arraste um item de arma/armadura de uma ficha de personagem para a cena →
  deve virar uma pile com a quantidade certa.
- Solte ouro (edite `system.gold` de um personagem e use a função de
  "Split Currency" / distribuir moedas do Item Piles) → deve refletir em `gp`.
- Configure um NPC como mercador (`Configure Item Pile` na ficha) e verifique
  se os preços exibidos batem com `system.cost` dos itens do Cairn.

## Personalização

Se você usar variantes do Cairn (ex.: hacks com moedas duplas, como prata e
cobre) ou módulos de terceiros que mudem o template de itens, edite o array
`CURRENCIES` e os caminhos `system.*` em `module.js` de acordo.
