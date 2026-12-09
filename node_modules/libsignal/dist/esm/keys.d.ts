import type { KeyPair } from './store.js';
export type PreKey = {
    keyId: number;
    keyPair: KeyPair;
};
export type SignedPreKey = PreKey & {
    signature: Uint8Array;
};
export declare const generateIdentityKeyPair: () => KeyPair;
/** A random 14-bit registration id. */
export declare const generateRegistrationId: () => number;
export declare const generatePreKey: (keyId: number) => PreKey;
/** A pre-key whose 33-byte public key is signed with the identity key. */
export declare const generateSignedPreKey: (identityKeyPair: KeyPair, keyId: number) => SignedPreKey;
