import { type SignalAddress } from './address.js';
import type { SessionStore, SignalOptions } from './store.js';
export type MessageType = 'pkmsg' | 'msg';
export type EncryptedMessage = {
    /** `pkmsg` while the session still waits for the peer's first reply. */
    type: MessageType;
    ciphertext: Uint8Array;
};
/** A peer's published keys, as fetched from the server. */
export type PreKeyBundle = {
    registrationId: number;
    identityKey: Uint8Array;
    signedPreKey: {
        keyId: number;
        publicKey: Uint8Array;
        signature: Uint8Array;
    };
    preKey?: {
        keyId: number;
        publicKey: Uint8Array;
    };
};
/** Encrypts for an established session. Throws `NO_SESSION` without one. */
export declare const encrypt: (store: SessionStore, address: SignalAddress, plaintext: Uint8Array, options?: SignalOptions) => Promise<EncryptedMessage>;
/**
 * Decrypts a `pkmsg` (which may start a session) or a `msg`. Consumes the
 * message key, so a second decrypt of the same ciphertext throws
 * `DUPLICATE_MESSAGE`.
 */
export declare const decrypt: (store: SessionStore, address: SignalAddress, message: EncryptedMessage, options?: SignalOptions) => Promise<Uint8Array>;
/**
 * Starts an outgoing session from a peer's bundle. The next {@link encrypt}
 * produces a `pkmsg`. An existing session is kept as a previous state.
 */
export declare const processPreKeyBundle: (store: SessionStore, address: SignalAddress, bundle: PreKeyBundle, options?: SignalOptions) => Promise<void>;
/** True when the stored row for `address` has a session that can send. */
export declare const hasSession: (store: SessionStore, address: SignalAddress) => Promise<boolean>;
/** Deletes the session rows for the given addresses in one commit. */
export declare const deleteSession: (store: SessionStore, addresses: SignalAddress | readonly SignalAddress[]) => Promise<void>;
