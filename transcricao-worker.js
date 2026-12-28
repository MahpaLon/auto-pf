// Transcrição automática das gravações, no próprio aparelho (Whisper via Transformers.js, processador).
// Roda em segundo plano para a tela não travar. O áudio não sai do celular.
// Os arquivos do pacote ficam guardados pelo sw.js (cache auto-pf-asr) e funcionam sem internet.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels = false;
env.useBrowserCache = false;   // quem guarda é o sw.js, para não ocupar o espaço duas vezes

const SR = 16000;
const MODELOS = { base: 'onnx-community/whisper-base', small: 'onnx-community/whisper-small' };
let asr = null, asrKey = '', fila = Promise.resolve();

async function carregar(chave) {
  const model = MODELOS[chave] || MODELOS.base;
  if (asr && asrKey === model) return;
  const files = {};
  let last = -1;
  asr = await pipeline('automatic-speech-recognition', model, {
    device: 'wasm', dtype: 'q8',
    progress_callback: p => {
      if (p.status === 'progress' && p.total) {
        files[p.file] = [p.loaded, p.total];
        let a = 0, b = 0;
        for (const [l, t] of Object.values(files)) { a += l; b += t; }
        const pct = Math.floor((a / b) * 100);
        if (pct !== last) { last = pct; postMessage({ t: 'dl', pct }); }
      }
    },
  });
  asrKey = model;
}

// Trechos de até 30 s, cortados no ponto mais silencioso entre 24 e 30 s.
function dividir(pcm) {
  const out = [], frame = SR / 10;
  let ini = 0;
  while (ini < pcm.length) {
    let fim = Math.min(ini + 30 * SR, pcm.length);
    if (fim < pcm.length) {
      let melhor = fim, menor = Infinity;
      for (let p = ini + 24 * SR; p + frame <= fim; p += frame) {
        let s = 0; for (let i = p; i < p + frame; i++) s += pcm[i] * pcm[i];
        if (s < menor) { menor = s; melhor = p + frame / 2; }
      }
      fim = Math.floor(melhor);
    }
    out.push(pcm.subarray(ini, fim));
    ini = fim;
  }
  return out;
}
const rms = a => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / a.length); };

async function tratar(d) {
  if (d.t === 'load') {
    try { await carregar(d.model); postMessage({ t: 'ready' }); }
    catch (err) { postMessage({ t: 'loaderr', msg: String(err && err.message || err) }); }
    return;
  }
  if (d.t === 'run') {
    try {
      await carregar(d.model);
      const trechos = dividir(d.audio), textos = [];
      for (let i = 0; i < trechos.length; i++) {
        postMessage({ t: 'prog', id: d.id, i: i + 1, total: trechos.length });
        const tr = trechos[i];
        if (tr.length < SR / 2 || rms(tr) < 0.0005) continue; // silêncio
        const r = await asr(tr, { language: 'portuguese', task: 'transcribe' });
        const tx = (r && r.text || '').trim();
        if (tx) textos.push(tx);
      }
      postMessage({ t: 'done', id: d.id, text: textos.join(' ').replace(/\s+/g, ' ').trim() });
    } catch (err) {
      postMessage({ t: 'err', id: d.id, msg: String(err && err.message || err) });
    }
  }
}

// Uma gravação por vez.
onmessage = e => { fila = fila.then(() => tratar(e.data)); };
