Hooks.once("item-piles-ready", async () => {

	const data = {

		"VERSION": "1.3.0",

		// Ator usado como "pile" padrão quando um item é arrastado para a cena.
		// O tipo "character" do Cairn é o único que já vem com o campo "gold",
		// então é o mais seguro para servir de base a piles e mercadores.
		"ACTOR_CLASS_TYPE": "character",

		// Cairn não distingue "loot"/"weapon"/"equipment" como tipos de item
		// separados dentro do template — deixamos em branco.
		"ITEM_CLASS_LOOT_TYPE": "",
		"ITEM_CLASS_WEAPON_TYPE": "weapon",
		"ITEM_CLASS_EQUIPMENT_TYPE": "armor",

		// Todos os tipos de item do Cairn (item, weapon, armor, spellbook, object)
		// usam o template "universal", que define system.quantity.
		"ITEM_QUANTITY_ATTRIBUTE": "system.quantity",

		// O mesmo template "universal" define system.cost (preço em peças de ouro).
		"ITEM_PRICE_ATTRIBUTE": "system.cost",

		// Cairn não tem tipos de item "não pegáveis" (feats, spells avulsos, etc.)
		// — features de personagem ficam em system.features (array), não são Items,
		// então não aparecem no inventário e não precisam de filtro.
		//
		// A exceção é o item especial "Fatigue"/"Fadiga" (criado pelo botão "+"
		// na ficha para representar sobrecarga de ouro/itens). Ele bloqueia a
		// possibilidade de ser pego de piles/mercadores. Usamos game.i18n.localize
		// em vez de escrever o nome fixo, para que o filtro funcione automaticamente
		// não importa o idioma configurado no mundo (inglês, português, etc.).
		"ITEM_FILTERS": [
			{ "path": "name", "filters": game.i18n.localize("CAIRN.Fatigue") }
		],

		// Usado para agrupar/empilhar itens "iguais" no inventário de uma pile.
		// Além de nome e tipo, incluímos os usos (system.uses.value/max) e a
		// descrição (system.description): assim, dois itens com o mesmo nome
		// mas com cargas restantes diferentes ou com texto/anotação diferente
		// NUNCA são empilhados automaticamente como se fossem idênticos — cada
		// um continua existindo como um item separado, com esses dados intactos,
		// tanto na pile quanto depois de transferido para o novo dono (o Item
		// Piles só funde a quantidade de itens que considera "iguais"; itens
		// tratados como diferentes são sempre clonados por inteiro, preservando
		// todos os campos do item original).
		"ITEM_SIMILARITIES": [
			"name",
			"type",
			"system.uses.value",
			"system.uses.max",
			"system.description"
		],

		// Cairn usa uma única moeda: "gold" (ouro), armazenada como número
		// em system.gold no ator (não como um Item). Por isso o tipo é "attribute".
		//
		// O nome e a abreviação usam game.i18n.localize("CAIRN.Gold"), a mesma
		// chave que o próprio Cairn usa para rotular o campo de ouro na ficha
		// ("Gold" em inglês, "Ouro" em português). Assim, ao trocar o idioma
		// do Foundry, a moeda também muda de nome automaticamente — em vez de
		// ficar travada em "Gold"/"gp" independentemente do idioma escolhido.
		"CURRENCIES": [
			{
				"type": "attribute",
				"name": game.i18n.localize("CAIRN.Gold"),
				"img": "icons/commodities/currency/coin-embossed-crown-gold.webp",
				"abbreviation": `{#} ${game.i18n.localize("CAIRN.Gold")}`,
				"data": {
					"path": "system.gold"
				},
				"primary": true,
				"exchangeRate": 1
			}
		],

		"SECONDARY_CURRENCIES": [],

		"PILE_DEFAULTS": {},

		"VAULT_STYLES": [],

		"SYSTEM_HOOKS": () => {}

	}

	await game.itempiles.API.addSystemIntegration(data);

});
