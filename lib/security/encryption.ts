import * as SecureStore from 'expo-secure-store';

const SECURE_STORE_KEY = 'medisafe_db_key';

function generateRandomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function generateEncryptionKey(): Promise<string> {
  const key = generateRandomHex(32);
  await SecureStore.setItemAsync(SECURE_STORE_KEY, key);
  return key;
}

export async function getOrCreateEncryptionKey(): Promise<string> {
  try {
    const existing = await SecureStore.getItemAsync(SECURE_STORE_KEY);
    if (existing !== null && existing.length === 64) {
      return existing;
    }
    return generateEncryptionKey();
  } catch (error) {
    console.error('Failed to get or create encryption key:', error);
    return generateEncryptionKey();
  }
}
