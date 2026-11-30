// Web3Forms delivery (https://web3forms.com). The access key is public by design:
// it can only send to the inbox it was issued for. Set VITE_WEB3FORMS_KEY in .env.
const KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const ENDPOINT = 'https://api.web3forms.com/submit';

/** Sends a submission; resolves on success, throws on any failure (including a missing key). */
export async function sendForm(fields) {
  if (!KEY) throw new Error('VITE_WEB3FORMS_KEY is not set — see .env.example');
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: KEY, from_name: 'leenaambwani.com', ...fields }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

export const isValidEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
export const isValidPhone = (v) => /^[+\d][\d\s-]{7,}$/.test(v.trim());
