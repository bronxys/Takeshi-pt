import { generateRegistrationId as coreRegistrationId } from 'baileys-core';
import { calculateSignature, generateKeyPair } from './curve.js';
const checkKeyId = (keyId) => {
    if (!Number.isInteger(keyId) || keyId < 0 || keyId > 0xffff_ffff) {
        throw new RangeError(`invalid key id: ${keyId}`);
    }
};
export const generateIdentityKeyPair = () => generateKeyPair();
/** A random 14-bit registration id. */
export const generateRegistrationId = () => coreRegistrationId();
export const generatePreKey = (keyId) => {
    checkKeyId(keyId);
    return { keyId, keyPair: generateKeyPair() };
};
/** A pre-key whose 33-byte public key is signed with the identity key. */
export const generateSignedPreKey = (identityKeyPair, keyId) => {
    checkKeyId(keyId);
    const keyPair = generateKeyPair();
    return { keyId, keyPair, signature: calculateSignature(identityKeyPair.private, keyPair.public) };
};
