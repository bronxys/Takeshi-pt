/** AES-256-CBC with PKCS#7 padding. */
export declare const aesCbcEncrypt: (key: Uint8Array, plaintext: Uint8Array, iv: Uint8Array) => Uint8Array;
/** AES-256-CBC with PKCS#7 padding. Throws `INVALID_MESSAGE` on bad padding. */
export declare const aesCbcDecrypt: (key: Uint8Array, ciphertext: Uint8Array, iv: Uint8Array) => Uint8Array;
export declare const hmacSha256: (key: Uint8Array, data: Uint8Array) => Uint8Array;
/**
 * Compares `mac` against the HMAC-SHA256 of `data`, truncated to `mac.length`
 * bytes, in constant time.
 */
export declare const verifyMac: (key: Uint8Array, data: Uint8Array, mac: Uint8Array) => boolean;
export declare const sha512: (data: Uint8Array) => Uint8Array;
/** HKDF-SHA256 (RFC 5869). */
export declare const hkdf: (input: Uint8Array, salt: Uint8Array, info: Uint8Array, length: number) => Uint8Array;
/**
 * HKDF-SHA256 split into 32-byte chunks, the form Signal's root, chain and
 * message keys are derived in. `chunks` defaults to 3.
 */
export declare const deriveSecrets: (input: Uint8Array, salt: Uint8Array, info: Uint8Array, chunks?: number) => Uint8Array[];
