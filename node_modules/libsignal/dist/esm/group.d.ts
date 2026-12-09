import type { SignalAddress } from './address.js';
import type { SenderKeyStore, SignalOptions } from './store.js';
/** The id a sender's record for `groupId` is stored under. */
export declare const senderKeyId: (groupId: string, sender: SignalAddress) => string;
/**
 * Our distribution message for `groupId`, creating our sender key on first
 * use. Send it to every member over their 1:1 sessions.
 */
export declare const createSenderKeyDistribution: (store: SenderKeyStore, groupId: string, sender: SignalAddress, options?: SignalOptions) => Promise<Uint8Array>;
/** Stores a member's sender key from the distribution message they sent us. */
export declare const processSenderKeyDistribution: (store: SenderKeyStore, groupId: string, sender: SignalAddress, distribution: Uint8Array, options?: SignalOptions) => Promise<void>;
/**
 * Encrypts with our sender key for `groupId`, creating it on first use. The
 * distribution message is returned too, for members that do not have it yet.
 */
export declare const groupEncrypt: (store: SenderKeyStore, groupId: string, sender: SignalAddress, plaintext: Uint8Array, options?: SignalOptions) => Promise<{
    ciphertext: Uint8Array;
    senderKeyDistributionMessage: Uint8Array;
}>;
/** Decrypts a member's group message. Throws `NO_SESSION` without their sender key. */
export declare const groupDecrypt: (store: SenderKeyStore, groupId: string, sender: SignalAddress, ciphertext: Uint8Array, options?: SignalOptions) => Promise<Uint8Array>;
