import type { KeyPair } from './store.js';
export declare const generateKeyPair: () => KeyPair;
/** The X25519 public key (33 bytes, 0x05-prefixed) for a private key. */
export declare const getPublicKey: (privateKey: Uint8Array) => Uint8Array;
/** X25519 shared secret, 32 bytes. */
export declare const calculateAgreement: (publicKey: Uint8Array, privateKey: Uint8Array) => Uint8Array;
/** XEdDSA signature, 64 bytes. */
export declare const calculateSignature: (privateKey: Uint8Array, message: Uint8Array) => Uint8Array;
/**
 * True when `signature` is a valid XEdDSA signature of `message`. A signature
 * of the wrong length is simply invalid; a malformed key throws `INVALID_KEY`.
 */
export declare const verifySignature: (publicKey: Uint8Array, message: Uint8Array, signature: Uint8Array) => boolean;
