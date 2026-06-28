const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

async function deriveKey(secret, salt) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256
    },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptJson(data, secret) {
  if (!secret) return { mode: 'plain', payload: data };
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(secret, salt);
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    textEncoder.encode(JSON.stringify(data))
  );

  return {
    mode: 'aes-gcm',
    iv: Array.from(iv),
    salt: Array.from(salt),
    payload: Array.from(new Uint8Array(encrypted))
  };
}

export async function decryptJson(record, secret) {
  if (!record || record.mode === 'plain') return record?.payload ?? null;
  const iv = new Uint8Array(record.iv);
  const salt = new Uint8Array(record.salt);
  const key = await deriveKey(secret, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    new Uint8Array(record.payload)
  );
  return JSON.parse(textDecoder.decode(decrypted));
}
