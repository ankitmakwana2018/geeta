// Hugging Face Inference API helpers (free tier)
// Model: mistralai/Mistral-7B-Instruct-v0.3

const HF_API_BASE = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3";

async function callHF(prompt: string, apiKey: string): Promise<string> {
  const res = await fetch(HF_API_BASE, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 300,
        temperature: 0.7,
        return_full_text: false,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HF API Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  // Response is array of [{generated_text: "..."}]
  if (Array.isArray(data) && data[0]?.generated_text) {
    return data[0].generated_text.trim();
  }
  throw new Error("Unexpected HF API response format");
}

export async function summarizeShlok(
  sanskrit: string,
  english: string,
  apiKey: string,
): Promise<string> {
  const prompt = `<s>[INST] You are a spiritual guide. Explain this Sanskrit shlok in simple, friendly language in 2-3 sentences. 

Sanskrit: ${sanskrit}
English translation: ${english}

Give a warm, practical explanation that anyone can understand. Do not repeat the Sanskrit. [/INST]`;
  return callHF(prompt, apiKey);
}

export async function translateShlok(
  text: string,
  targetLang: string,
  apiKey: string,
): Promise<string> {
  const prompt = `<s>[INST] Translate the following spiritual text accurately to ${targetLang}. Only output the translation, nothing else.

Text: ${text} [/INST]`;
  return callHF(prompt, apiKey);
}

export async function generateDailyTip(
  shlok: { sanskrit: string; english: string; ref: string },
  apiKey: string,
): Promise<string> {
  const prompt = `<s>[INST] Based on this shlok from ${shlok.ref}, give one short, practical spiritual tip for daily life (1-2 sentences max). Be warm and actionable.

Shlok: "${shlok.english}" [/INST]`;
  return callHF(prompt, apiKey);
}
