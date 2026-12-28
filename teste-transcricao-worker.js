// Teste de transcrição no aparelho (Whisper via Transformers.js).
// Roda em segundo plano para a tela não travar. O áudio não sai do celular.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels = false;   // modelos vêm do Hugging Face e ficam guardados no navegador
env.useBrowserCache = true;

const SR = 16000;
let asr = null, asrKey = '';

async function carregar(model, gpu) {
  const key = model + '|' + gpu;
  if (asr && asrKey === key) return { secs: 0, device: asrKey.split('|')[1] };
  const files = {};
  let last = 0;
  const progress_callback = p => {
    if (p.status === 'progress' && p.total) {
      files[p.file] = [p.loaded, p.total];
      let a = 0, b = 0;
      for (const [l, t] of Object.values(files)) { a += l; b += t; }
      const pct = Math.floor((a / b) * 100);
      if (pct !== last) { last = pct; postMessage({ t: 'dl', pct }); }
    }
  };
  const t0 = performance.now();
  let device = gpu;
  try {
    if (gpu === 'webgpu') {
      // fp32 no codificador: o fp16 dá resultado vazio em alguns celulares
      asr = await pipeline('automatic-speech-recognition', model, {
        device: 'webgpu',
        dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
        progress_callback,
      });
    } else throw new Error('processador');
  } catch (e) {
    device = 'wasm';
    asr = await pipeline('automatic-speech-recognition', model, {
      device: 'wasm', dtype: 'q8', progress_callback,
    });
  }
  asrKey = model + '|' + device;
  return { secs: (performance.now() - t0) / 1000, device };
}

// Divide o áudio em trechos de até 30 s, cortando no ponto mais silencioso entre 24 e 30 s.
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

onmessage = async e => {
  const { model, gpu, audio } = e.data;
  try {
    const trechos = dividir(audio);
    const { secs, device } = await carregar(model, gpu);
    postMessage({ t: 'loaded', secs, device: device === 'wasm' ? 'processador (WASM)' : 'aceleração gráfica (WebGPU)', total: trechos.length });
    let pulados = 0, vazios = 0;
    for (const tr of trechos) {
      if (tr.length < SR / 2 || rms(tr) < 0.0005) { pulados++; postMessage({ t: 'part', text: '' }); continue; } // pula silêncio
      const r = await asr(tr, { language: 'portuguese', task: 'transcribe' });
      const text = (r && r.text || '').trim();
      if (!text) vazios++;
      postMessage({ t: 'part', text });
    }
    postMessage({ t: 'done', pulados, vazios });
  } catch (err) {
    postMessage({ t: 'err', msg: String(err && err.message || err) });
  }
};
