/**
 * Signal Protocol sessions and sender keys on the Baileys core.
 *
 * Operations are plain async functions over a small store interface: each
 * one reads the rows it needs, runs the protocol in the core, and passes
 * everything it changed to `store.commit` in a single call.
 */
export { addressToString, createAddress, parseAddress } from './address.js';
export { isSignalError, SignalError, UntrustedIdentityError } from './errors.js';
export { createSenderKeyDistribution, groupDecrypt, groupEncrypt, processSenderKeyDistribution, senderKeyId } from './group.js';
export { generateIdentityKeyPair, generatePreKey, generateRegistrationId, generateSignedPreKey } from './keys.js';
export { decrypt, deleteSession, encrypt, hasSession, processPreKeyBundle } from './session.js';
