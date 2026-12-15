#!/usr/bin/env node
// ---------------------------------------------------------------------------
// Autograder — Prova Final (E1-E9) · Central de Eventos
// Núcleo 1-N (50 pts) + Bônus N-N (20 pts). Total automático: 70.
// (Os outros 50 pontos da prova são da avaliação do professor — fora do autograder.)
// Age como cliente HTTP: status, corpo JSON e trechos do HTML da tela /eventos.
//
// USO:  BASE_URL=http://localhost:3000 node check.mjs
//       GRADE_JSON=/caminho/nota.json BASE_URL=... node check.mjs
// ---------------------------------------------------------------------------
import { writeFileSync } from 'node:fs';

const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const uniq = (p) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;

let obtido = 0, total = 0;
const linhas = [];
function reg(nome, pts, ok, det = '') {
  total += pts; if (ok) obtido += pts;
  linhas.push({ nome, pontos: ok ? pts : 0, max: pts, ok, det });
  console.log(`${ok ? '✓' : '✗'} [${String(ok ? pts : 0).padStart(3)}/${pts}] ${nome}${ok || !det ? '' : `  — ${det}`}`);
}
async function req(metodo, caminho, { json } = {}) {
  const opts = { method: metodo, redirect: 'manual' };
  if (json !== undefined) { opts.headers = { 'Content-Type': 'application/json' }; opts.body = JSON.stringify(json); }
  const res = await fetch(BASE + caminho, opts);
  const corpo = await res.text().catch(() => '');
  let dados = null; try { dados = JSON.parse(corpo); } catch {}
  return { status: res.status, corpo, dados };
}

async function main() {
  console.log(`\nAutograder — Prova Final · Central de Eventos (1-N + bônus N-N)\nBASE_URL: ${BASE}\n`);
  console.log('— Núcleo (1-N) — 50 pts —');

  // 1) POST /api/locais cria (201) e persiste (aparece no GET)
  const localNome = uniq('Local');
  let localId = null;
  try {
    const r = await req('POST', '/api/locais', { json: { nome: localNome, cidade: 'Maceió' } });
    localId = r.dados && r.dados.id;
    const lista = await req('GET', '/api/locais');
    const achou = Array.isArray(lista.dados) && lista.dados.some((l) => l.id === localId && l.nome === localNome);
    reg('POST /api/locais cria (201) e aparece no GET /api/locais', 7, r.status === 201 && !!localId && achou, `status ${r.status}`);
  } catch (e) { reg('POST/GET /api/locais', 7, false, e.message); }

  // 2) POST /api/locais sem cidade -> 400
  try { const r = await req('POST', '/api/locais', { json: { nome: 'Sem Cidade' } });
    reg('POST /api/locais sem cidade -> 400', 6, r.status === 400, `status ${r.status}`);
  } catch (e) { reg('locais 400', 6, false, e.message); }

  // 3) POST /api/eventos válido -> 201
  const evTitulo = uniq('Evento');
  let eventoId = null;
  try {
    if (!localId) throw new Error('sem local');
    const r = await req('POST', '/api/eventos', { json: { titulo: evTitulo, data: '2026-07-01', vagas: 1, localId } });
    eventoId = r.dados && r.dados.id;
    reg('POST /api/eventos válido -> 201', 7, r.status === 201 && !!eventoId, `status ${r.status}`);
  } catch (e) { reg('eventos 201', 7, false, e.message); }

  // 4) POST /api/eventos com vagas <= 0 -> 400
  try { const r = await req('POST', '/api/eventos', { json: { titulo: 'X', data: '2026-07-01', vagas: 0, localId } });
    reg('POST /api/eventos com vagas<=0 -> 400', 6, r.status === 400, `status ${r.status}`);
  } catch (e) { reg('eventos 400', 6, false, e.message); }

  // 5) RELACIONAMENTO: POST /api/eventos com local inexistente -> 404
  try { const r = await req('POST', '/api/eventos', { json: { titulo: 'X', data: '2026-07-01', vagas: 5, localId: 999999 } });
    reg('Relacionamento — evento com local inexistente -> 404', 8, r.status === 404, `status ${r.status}`);
  } catch (e) { reg('evento local inexistente', 8, false, e.message); }

  // 6) RELACIONAMENTO: GET /api/eventos traz o nome do local (include)
  try {
    const r = await req('GET', '/api/eventos');
    const ev = Array.isArray(r.dados) ? r.dados.find((e) => e.id === eventoId) : null;
    const nomeLocal = ev && ev.local && ev.local.nome;
    reg('Relacionamento — GET /api/eventos traz o nome do local (include)', 8, r.status === 200 && nomeLocal === localNome, nomeLocal ? `veio "${nomeLocal}"` : 'sem local no evento');
  } catch (e) { reg('eventos include local', 8, false, e.message); }

  // 7) TELA: GET /eventos (HTML) mostra o título do evento e o nome do local
  try {
    const r = await req('GET', '/eventos');
    const ok = r.status === 200 && r.corpo.includes(evTitulo) && r.corpo.includes(localNome);
    reg('Tela — GET /eventos (HTML) lista o evento com o nome do local', 8, ok, `status ${r.status}`);
  } catch (e) { reg('tela /eventos', 8, false, e.message); }

  console.log('\n— Bônus (N-N) — 20 pts —');

  // 8) POST /api/participantes cria (201)
  const email1 = `${uniq('p')}@ifal.edu.br`;
  let pid1 = null, pid2 = null;
  try {
    const r = await req('POST', '/api/participantes', { json: { nome: 'Ana', email: email1 } });
    pid1 = r.dados && r.dados.id;
    reg('POST /api/participantes cria (201)', 3, r.status === 201 && !!pid1, `status ${r.status}`);
  } catch (e) { reg('participantes 201', 3, false, e.message); }

  // 9) POST /api/participantes com email duplicado -> 409
  try { const r = await req('POST', '/api/participantes', { json: { nome: 'Outra', email: email1 } });
    reg('POST /api/participantes com email duplicado -> 409', 3, r.status === 409, `status ${r.status}`);
  } catch (e) { reg('participantes 409', 3, false, e.message); }

  // participante 2 (fixture para o teste de capacidade)
  try { const r = await req('POST', '/api/participantes', { json: { nome: 'Bruno', email: `${uniq('p')}@ifal.edu.br` } }); pid2 = r.dados && r.dados.id; } catch {}

  // 10) POST /api/inscricoes inscreve (201)
  try {
    if (!pid1 || !eventoId) throw new Error('faltam fixtures');
    const r = await req('POST', '/api/inscricoes', { json: { participanteId: pid1, eventoId } });
    reg('POST /api/inscricoes inscreve (201)', 4, r.status === 201, `status ${r.status}`);
  } catch (e) { reg('inscricoes 201', 4, false, e.message); }

  // 11) POST /api/inscricoes duplicada (mesmo par) -> 409
  try { const r = await req('POST', '/api/inscricoes', { json: { participanteId: pid1, eventoId } });
    reg('POST /api/inscricoes duplicada -> 409', 4, r.status === 409, `status ${r.status}`);
  } catch (e) { reg('inscricoes 409', 4, false, e.message); }

  // 12) CAPACIDADE: evento com vagas=1 já cheio -> 422
  try {
    if (!pid2) throw new Error('sem participante 2');
    const r = await req('POST', '/api/inscricoes', { json: { participanteId: pid2, eventoId } });
    reg('Capacidade — inscrição em evento sem vaga -> 422', 4, r.status === 422, `status ${r.status}`);
  } catch (e) { reg('inscricoes 422', 4, false, e.message); }

  // 13) GET /api/eventos/:id/participantes -> 200 (lista)
  try {
    const r = await req('GET', `/api/eventos/${eventoId}/participantes`);
    reg('GET /api/eventos/:id/participantes -> 200 (lista)', 2, r.status === 200 && Array.isArray(r.dados) && r.dados.length >= 1, `status ${r.status}`);
  } catch (e) { reg('lista participantes', 2, false, e.message); }

  const pct = total ? Math.round((obtido / total) * 100) : 0;
  console.log(`\nNOTA (automático): ${obtido}/${total}  (${pct}%)   [núcleo 50 + bônus 20]\n`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = [`## Autograder — Prova Final (Central de Eventos)`, ``, `**Nota automática: ${obtido}/${total} (${pct}%)**`, ``,
      `| Checagem | Pontos |`, `|---|---:|`, ...linhas.map((l) => `| ${l.ok ? '✓' : '✗'} ${l.nome} | ${l.pontos}/${l.max} |`)].join('\n');
    try { writeFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n', { flag: 'a' }); } catch {}
  }
  if (process.env.GRADE_JSON) { try { writeFileSync(process.env.GRADE_JSON, JSON.stringify({ obtido, total, pct, linhas }, null, 2)); } catch {} }
  process.exit(obtido === total ? 0 : 1);
}
main().catch((e) => { console.error('Falha geral do autograder:', e); process.exit(1); });
