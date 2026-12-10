// Real Web Crypto API AES-GCM 256-bit Encryption + SHA-256 Integrity Verification

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function importRoomAesKey(base64Key: string): Promise<CryptoKey> {
  const rawBytes = base64ToBytes(base64Key);
  return window.crypto.subtle.importKey(
    'raw',
    rawBytes,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function computeSha256Hex(text: string): Promise<string> {
  const encoded = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function encryptE2EEMessage(
  plaintext: string,
  base64Key: string
): Promise<{ ciphertext: string; iv: string; integrityHash: string }> {
  const key = await importRoomAesKey(base64Key);
  const ivBytes = window.crypto.getRandomValues(new Uint8Array(12));
  const encodedText = new TextEncoder().encode(plaintext);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: ivBytes },
    key,
    encodedText
  );

  const integrityHash = await computeSha256Hex(plaintext);

  return {
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    iv: bytesToBase64(ivBytes),
    integrityHash,
  };
}

export async function decryptE2EEMessage(
  ciphertextB64: string,
  ivB64: string,
  expectedHash: string,
  base64Key: string
): Promise<{ text: string; integrityVerified: boolean }> {
  try {
    const key = await importRoomAesKey(base64Key);
    const cipherBytes = base64ToBytes(ciphertextB64);
    const ivBytes = base64ToBytes(ivB64);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      key,
      cipherBytes
    );

    const text = new TextDecoder().decode(decryptedBuffer);
    const actualHash = await computeSha256Hex(text);

    return {
      text,
      integrityVerified: actualHash === expectedHash,
    };
  } catch {
    return {
      text: '[Encrypted payload could not be decrypted]',
      integrityVerified: false,
    };
  }
}