import { decryptPreKeyWithSnapshot, decryptWhisperWithSnapshot, encryptWithSnapshot, processBundleWithSnapshot } from 'baileys-core';
import { addressToString } from './address.js';
import { view } from './bytes.js';
import { fromCoreError, SignalError, UntrustedIdentityError } from './errors.js';
import { isLegacySessionRecord, legacySkippedKeyLimit } from './legacy-session.js';
import { toTypedRecord } from './legacy-session-codec.js';
import { hasWrites, withCoreAddress, withLock } from './lock.js';
import { readPreKeyHeader } from './prekey-header.js';
import { hasOpenSession, toStoredSession } from './session-format.js';
const errorText = (error) => (error instanceof Error ? error.message : String(error));
const prepare = async (store, id, options, ciphertext) => {
    const [local, stored, peerIdentity] = await Promise.all([
        store.getLocalIdentity(),
        store.loadSession(id),
        store.loadIdentity(id)
    ]);
    const snapshot = {
        identity: { public: local.identityKeyPair.public, private: local.identityKeyPair.private },
        registrationId: local.registrationId,
        projectLegacySession: (options.sessionFormat ?? 'legacy') === 'legacy'
    };
    if (peerIdentity)
        snapshot.peerIdentity = peerIdentity;
    if (isLegacySessionRecord(stored)) {
        try {
            snapshot.legacySession = { record: toTypedRecord(stored) };
            const limit = legacySkippedKeyLimit(stored);
            if (limit !== undefined)
                snapshot.legacySession.skippedKeyLimit = limit;
        }
        catch (error) {
            options.logger?.warn({ address: id, err: error }, 'stored session is unreadable, treating it as absent');
        }
    }
    else if (stored) {
        snapshot.session = stored;
    }
    if (ciphertext) {
        const { preKeyId, signedPreKeyId } = readPreKeyHeader(ciphertext);
        const [preKey, signedPreKey] = await Promise.all([
            preKeyId === undefined ? undefined : store.loadPreKey(preKeyId),
            store.loadSignedPreKey(signedPreKeyId ?? 0)
        ]);
        if (preKey && preKeyId !== undefined) {
            snapshot.preKeys = [{ id: preKeyId, keyPair: { public: preKey.public, private: preKey.private } }];
        }
        if (signedPreKey) {
            const { keyPair, signature } = signedPreKey;
            snapshot.signedPreKeys = [
                {
                    id: signedPreKeyId ?? 0,
                    keyPair: { public: keyPair.public, private: keyPair.private },
                    signature
                }
            ];
        }
    }
    return snapshot;
};
const toWrites = (id, changes, options) => {
    const writes = {};
    if (changes.sessionCleared) {
        writes.sessions = { [id]: null };
    }
    else if (changes.legacySession) {
        writes.sessions = { [id]: toStoredSession(changes.legacySession) };
    }
    else if (changes.session) {
        if ((options.sessionFormat ?? 'legacy') === 'legacy') {
            throw new SignalError('PROTOCOL_ERROR', 'the core returned a native session for a legacy store');
        }
        writes.sessions = { [id]: view(changes.session) };
    }
    if (changes.identity)
        writes.identities = { [id]: view(changes.identity) };
    if (changes.removedPreKeyId !== undefined)
        writes.preKeys = { [changes.removedPreKeyId]: null };
    return writes;
};
/**
 * The shared lock → snapshot → core → commit sequence. `run` may throw core
 * errors; they come out as {@link SignalError}s.
 */
const runSession = (store, address, options, direction, run, prekeyMessage) => {
    const id = addressToString(address);
    return withLock(store, [
        { type: 'session', id },
        { type: 'identity', id }
    ], async () => {
        const snapshot = await prepare(store, id, options, prekeyMessage);
        const result = await withCoreAddress(address, async (handle) => {
            try {
                return await run(snapshot, handle);
            }
            catch (error) {
                const failure = fromCoreError(error);
                // A 6.x row the core cannot import is treated as absent, as a
                // missing row would be. Too large a backlog is not: dropping
                // it would lose messages the peer already sent.
                if (!snapshot.legacySession ||
                    failure.code !== 'INVALID_SESSION' ||
                    !failure.message.startsWith('snapshot.legacySession:')) {
                    throw failure;
                }
                options.logger?.warn({ address: id, err: failure }, 'stored session is unreadable, treating it as absent');
                delete snapshot.legacySession;
                try {
                    return await run(snapshot, handle);
                }
                catch (retryError) {
                    throw fromCoreError(retryError);
                }
            }
        });
        const { changes } = result;
        if (changes.identity && store.isTrustedIdentity) {
            const identity = view(changes.identity);
            if (!(await store.isTrustedIdentity(id, identity, direction))) {
                throw new UntrustedIdentityError(id, identity);
            }
        }
        if (changes.sessionCleared) {
            options.logger?.info?.({ address: id }, 'identity key changed, session will be re-established');
        }
        const writes = toWrites(id, changes, options);
        if (hasWrites(writes))
            await store.commit(writes);
        return result;
    });
};
/** Encrypts for an established session. Throws `NO_SESSION` without one. */
export const encrypt = async (store, address, plaintext, options = {}) => {
    const { ciphertext, messageType } = await runSession(store, address, options, 'sending', (snapshot, handle) => encryptWithSnapshot(snapshot, handle, plaintext));
    return { type: messageType === 3 ? 'pkmsg' : 'msg', ciphertext: view(ciphertext) };
};
/**
 * Decrypts a `pkmsg` (which may start a session) or a `msg`. Consumes the
 * message key, so a second decrypt of the same ciphertext throws
 * `DUPLICATE_MESSAGE`.
 */
export const decrypt = async (store, address, message, options = {}) => {
    const { type, ciphertext } = message;
    if (type !== 'pkmsg' && type !== 'msg') {
        throw new SignalError('INVALID_MESSAGE', `unknown message type: ${String(type)}`);
    }
    const { plaintext } = await runSession(store, address, options, 'receiving', async (snapshot, handle) => {
        if (type === 'msg')
            return decryptWhisperWithSnapshot(snapshot, handle, ciphertext);
        try {
            return await decryptPreKeyWithSnapshot(snapshot, handle, ciphertext);
        }
        catch (error) {
            // A prekey message carries everything needed to build a new
            // session, so a stored native row the core cannot read is
            // replaced rather than leaving the conversation stuck on it.
            if (!snapshot.session || !errorText(error).includes('snapshot.session'))
                throw error;
            options.logger?.warn({ address: addressToString(address) }, 'stored session is unreadable, rebuilding from the prekey message');
            return decryptPreKeyWithSnapshot({ ...snapshot, session: undefined }, handle, ciphertext);
        }
    }, type === 'pkmsg' ? ciphertext : undefined);
    return view(plaintext);
};
/**
 * Starts an outgoing session from a peer's bundle. The next {@link encrypt}
 * produces a `pkmsg`. An existing session is kept as a previous state.
 */
export const processPreKeyBundle = async (store, address, bundle, options = {}) => {
    await runSession(store, address, options, 'sending', (snapshot, handle) => processBundleWithSnapshot(snapshot, handle, {
        registrationId: bundle.registrationId,
        identityKey: bundle.identityKey,
        preKey: bundle.preKey ? { keyId: bundle.preKey.keyId, publicKey: bundle.preKey.publicKey } : undefined,
        signedPreKey: {
            keyId: bundle.signedPreKey.keyId,
            publicKey: bundle.signedPreKey.publicKey,
            signature: bundle.signedPreKey.signature
        }
    }));
};
/** True when the stored row for `address` has a session that can send. */
export const hasSession = async (store, address) => hasOpenSession(await store.loadSession(addressToString(address)));
/** Deletes the session rows for the given addresses in one commit. */
export const deleteSession = async (store, addresses) => {
    const ids = (Array.isArray(addresses) ? addresses : [addresses]).map(addressToString);
    if (!ids.length)
        return;
    await withLock(store, ids.map(id => ({ type: 'session', id })), async () => {
        await store.commit({ sessions: Object.fromEntries(ids.map(id => [id, null])) });
    });
};
