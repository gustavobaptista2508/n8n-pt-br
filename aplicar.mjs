#!/usr/bin/env node
// Aplica a tradução pt-BR na interface já compilada do n8n (imagem oficial).
// Uso: node aplicar.mjs [pasta n8n-editor-ui/dist]
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MINIMO = Number(process.env.COBERTURA_MINIMA ?? 70); // % abaixo disso o build falha
const dic = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pt-BR.json'), 'utf8'));

function acharDist() {
	if (process.argv[2]) return process.argv[2];
	const raiz = '/usr/local/lib/node_modules/n8n/node_modules';
	const direto = join(raiz, 'n8n-editor-ui/dist');
	if (existsSync(direto)) return realpathSync(direto);
	const pnpm = join(raiz, '.pnpm');
	for (const d of existsSync(pnpm) ? readdirSync(pnpm) : []) {
		const p = join(pnpm, d, 'node_modules/n8n-editor-ui/dist');
		if (d.startsWith('n8n-editor-ui@') && existsSync(p)) return p;
	}
	throw new Error('Pasta n8n-editor-ui/dist não encontrada. Informe o caminho como argumento.');
}

// pt-BR.json: { chave: { hash do texto em inglês: tradução } }
const total = Object.values(dic).reduce((n, t) => n + Object.keys(t).length, 0);
const hash = (t) => createHash('sha256').update(t).digest('hex').slice(0, 12);

const escapar = (s) => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
function ler(lit) {
	const q = lit[0];
	if (q === '`' && /(?<!\\)\$\{/.test(lit)) return null; // template dinâmico: não mexer
	return lit.slice(1, -1).replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r?\n|[\s\S])/g, (_, c) => {
		if (/^u\{/.test(c)) return String.fromCodePoint(parseInt(c.slice(2, -1), 16));
		if (/^[ux]./.test(c)) return String.fromCharCode(parseInt(c.slice(1), 16));
		return { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0', '\n': '' }[c] ?? c;
	});
}

// Só arquivos que contêm os blocos de texto; só pares "chave: texto em inglês idêntico".
const PAR = /(?<=[{,])("(?:[^"\\\n]+)"|'(?:[^'\\\n]+)'|`(?:[^`\\\n]+)`|[A-Za-z_$][\w$]*):(`(?:[^`\\]|\\[\s\S])*`|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g;
const MARCAS = ['_reusableBaseText', 'nds.auth.roundup'];

const dist = acharDist();
const assets = join(dist, 'assets');
let trocados = 0, iguais = 0, divergentes = 0;
for (const nome of readdirSync(assets).filter((f) => f.endsWith('.js'))) {
	const arq = join(assets, nome);
	const js = readFileSync(arq, 'utf8');
	if (!MARCAS.some((m) => js.includes(m))) continue;
	const novo = js.replace(PAR, (tudo, chave, lit) => {
		const k = /^["'`]/.test(chave) ? chave.slice(1, -1) : chave;
		const op = Object.hasOwn(dic, k) ? dic[k] : undefined;
		if (!op) return tudo;
		const en = ler(lit);
		if (en === null) return tudo;
		const pt = op[hash(en)];
		if (pt === undefined) { if (k.includes('.')) divergentes++; return tudo; }
		if (pt === en) { iguais++; return tudo; }
		trocados++;
		return `${chave}:${escapar(pt)}`;
	});
	if (novo !== js) { writeFileSync(arq, novo); console.log(`${nome}: atualizado`); }
}
const html = join(dist, 'index.html');
writeFileSync(html, readFileSync(html, 'utf8').replace('<html lang="en">', '<html lang="pt-BR">'));

const cobertura = (100 * (trocados + iguais)) / total;
console.log(`Traduzidos: ${trocados} | iguais ao inglês: ${iguais} | texto mudou nesta versão (fica em inglês): ${divergentes} | cobertura do dicionário: ${cobertura.toFixed(1)}%`);
if (cobertura < MINIMO) {
	console.error(`Cobertura abaixo de ${MINIMO}%. A versão do n8n é incompatível com este pacote ou já foi traduzida.`);
	process.exit(1);
}
