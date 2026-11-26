const PBKDF2_ITERATIONS = 310_000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;

export interface EncryptedPayload {
	salt: string;
	iv: string;
	cipherText: string;
}

export function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';

	for (const byte of bytes) {
		binary += String.fromCharCode(byte);
	}

	return btoa(binary);
}

export function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

export async function deriveKey(
	pin: string,
	salt: Uint8Array
): Promise<CryptoKey> {
	const keyMaterial = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(pin),
		'PBKDF2',
		false,
		['deriveKey']
	);

	const saltBuffer = new ArrayBuffer(salt.byteLength);
	new Uint8Array(saltBuffer).set(salt);

	return crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: saltBuffer,
			iterations: PBKDF2_ITERATIONS,
			hash: 'SHA-256'
		},
		keyMaterial,
		{
			name: 'AES-GCM',
			length: 256
		},
		false,
		['encrypt', 'decrypt']
	);
}

export async function encryptJson<T>(
	value: T,
	pin: string
): Promise<EncryptedPayload> {
	const salt = crypto.getRandomValues(
		new Uint8Array(SALT_LENGTH)
	);

	const iv = crypto.getRandomValues(
		new Uint8Array(IV_LENGTH)
	);

	const key = await deriveKey(pin, salt);

	const plainText = new TextEncoder().encode(
		JSON.stringify(value)
	);

	const ivBuffer = new ArrayBuffer(iv.byteLength);
	new Uint8Array(ivBuffer).set(iv);

	const cipherText = await crypto.subtle.encrypt(
		{
			name: 'AES-GCM',
			iv: ivBuffer
		},
		key,
		plainText
	);

	return {
		salt: bytesToBase64(salt),
		iv: bytesToBase64(iv),
		cipherText: bytesToBase64(
			new Uint8Array(cipherText)
		)
	};
}

export async function decryptJson<T>(
	payload: EncryptedPayload,
	pin: string
): Promise<T> {
	const salt = base64ToBytes(payload.salt);
	const iv = base64ToBytes(payload.iv);
	const cipherText = base64ToBytes(payload.cipherText);

	const key = await deriveKey(pin, salt);

	const ivBuffer = new ArrayBuffer(iv.byteLength);
	new Uint8Array(ivBuffer).set(iv);

	const cipherTextBuffer = new ArrayBuffer(
		cipherText.byteLength
	);
	new Uint8Array(cipherTextBuffer).set(cipherText);

	try {
		const plainText = await crypto.subtle.decrypt(
			{
				name: 'AES-GCM',
				iv: ivBuffer
			},
			key,
			cipherTextBuffer
		);

		const json = new TextDecoder().decode(plainText);
		
		return JSON.parse(json) as T;
	}
	catch {
		throw new Error('PIN incorreto ou dados criptografados inválidos.');
	}
}