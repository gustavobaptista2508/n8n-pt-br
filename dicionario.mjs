#!/usr/bin/env node
// Manutenção do pt-BR.json.
//   node dicionario.mjs faltantes 3.6.8 > faltantes.json   lista textos sem tradução na versão
//   node dicionario.mjs adicionar faltantes.json           inclui os itens com "pt" preenchido
//   node dicionario.mjs validar                            confere o formato do pt-BR.json
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const ARQ = new URL('./pt-BR.json', import.meta.url);
const dic = JSON.parse(readFileSync(ARQ, 'utf8'));
const hash = (t) => createHash('sha256').update(t).digest('hex').slice(0, 12);
const marcas = (t) => [...new Set(t.match(/\{\w+\}|%%\w+%%|@:[\w.]+/g) ?? [])].sort().join();
const [cmd, arg] = process.argv.slice(2);

function* folhas(obj) {
	for (const [k, v] of Object.entries(obj)) {
		if (typeof v === 'string') yield [k, v];
		else if (v && typeof v === 'object') yield* folhas(v);
	}
}

if (cmd === 'faltantes' && /^\d+\.\d+\.\d+$/.test(arg ?? '')) {
	const url = `https://raw.githubusercontent.com/n8n-io/n8n/n8n@${arg}/packages/frontend/@n8n/i18n/src/locales/en.json`;
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
	const lista = [];
	for (const [chave, en] of folhas(await res.json())) {
		if (!Object.hasOwn(dic, chave) || dic[chave][hash(en)] === undefined) lista.push({ chave, en, pt: '' });
	}
	console.error(`${lista.length} textos sem tradução na ${arg}`);
	console.log(JSON.stringify(lista, null, 1));
} else if (cmd === 'adicionar' && arg) {
	let n = 0;
	for (const { chave, en, pt } of JSON.parse(readFileSync(arg, 'utf8'))) {
		if (!pt) continue;
		if (marcas(en) !== marcas(pt)) throw new Error(`${chave}: placeholders diferentes do original`);
		if (en.split(' | ').length !== pt.split(' | ').length) throw new Error(`${chave}: número de formas plurais diferente`);
		(dic[chave] ??= {})[hash(en)] = pt;
		n++;
	}
	const ordenado = Object.fromEntries(Object.entries(dic).sort(([a], [b]) => (a < b ? -1 : 1)));
	writeFileSync(ARQ, JSON.stringify(ordenado, null, 1) + '\n');
	console.log(`${n} traduções incluídas`);
} else if (cmd === 'validar') {
	let n = 0;
	for (const [k, t] of Object.entries(dic)) for (const [h, pt] of Object.entries(t)) {
		if (!/^[0-9a-f]{12}$/.test(h) || typeof pt !== 'string') throw new Error(`Item inválido: ${k}`);
		n++;
	}
	console.log(`${n} traduções válidas`);
} else {
	console.error('Uso: dicionario.mjs faltantes <versão> | adicionar <arquivo> | validar');
	process.exit(1);
}
