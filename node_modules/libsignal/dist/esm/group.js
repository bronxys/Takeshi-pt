import { GroupCipher, GroupSessionBuilder, ProtocolAddress, SenderKeyDistributionMessage, SenderKeyName } from 'baileys-core';
import { view } from './bytes.js';
import { fromCoreError } from './errors.js';
import { withCoreAddress, withLock } from './lock.js';
const using = async (handle, work) => {
    try {
        return await work(handle);
    }
    finally {
        handle.free();
    }
};
const nameOf = (groupId, handle) => {
    const name = new SenderKeyName(groupId, handle);
    try {
        return name.toString();
    }
    finally {
        name.free();
    }
};
/** The id a sender's record for `groupId` is stored under. */
export const senderKeyId = (groupId, sender) => {
    const handle = new ProtocolAddress(sender.name, sender.deviceId);
    try {
        return nameOf(groupId, handle);
    }
    finally {
        handle.free();
    }
};
/**
 * Locks the sender's record, lets the core read it through an in-memory
 * overlay, and commits what the core wrote once the operation succeeds.
 */
const runGroup = (store, groupId, sender, options, work) => withCoreAddress(sender, async (handle) => {
    const id = nameOf(groupId, handle);
    return withLock(store, [{ type: 'sender-key', id }], async () => {
        const pending = new Map();
        const storage = {
            legacySenderKeyWrites: (options.senderKeyFormat ?? 'legacy') === 'legacy',
            loadSenderKey: async (key) => pending.get(key) ?? (await store.loadSenderKey(key)),
            storeSenderKey: (key, record) => {
                pending.set(key, new Uint8Array(record));
            }
        };
        let result;
        try {
            result = await work({ storage, handle, name: () => new SenderKeyName(groupId, handle) });
        }
        catch (error) {
            throw fromCoreError(error, 'SENDER_KEY_ERROR');
        }
        if (pending.size)
            await store.commit({ senderKeys: Object.fromEntries(pending) });
        return result;
    });
});
const distribute = ({ storage, name }) => using(new GroupSessionBuilder(storage), builder => using(name(), async (senderKeyName) => using(await builder.create(senderKeyName), message => view(message.serialize()))));
/**
 * Our distribution message for `groupId`, creating our sender key on first
 * use. Send it to every member over their 1:1 sessions.
 */
export const createSenderKeyDistribution = (store, groupId, sender, options = {}) => runGroup(store, groupId, sender, options, distribute);
/** Stores a member's sender key from the distribution message they sent us. */
export const processSenderKeyDistribution = (store, groupId, sender, distribution, options = {}) => runGroup(store, groupId, sender, options, ({ storage, name }) => using(SenderKeyDistributionMessage.deserialize(distribution), message => using(new GroupSessionBuilder(storage), builder => using(name(), senderKeyName => builder.process(senderKeyName, message)))));
/**
 * Encrypts with our sender key for `groupId`, creating it on first use. The
 * distribution message is returned too, for members that do not have it yet.
 */
export const groupEncrypt = (store, groupId, sender, plaintext, options = {}) => runGroup(store, groupId, sender, options, async (context) => {
    const senderKeyDistributionMessage = await distribute(context);
    const ciphertext = await using(new GroupCipher(context.storage, groupId, context.handle), cipher => cipher.encrypt(plaintext));
    return { ciphertext: view(ciphertext), senderKeyDistributionMessage };
});
/** Decrypts a member's group message. Throws `NO_SESSION` without their sender key. */
export const groupDecrypt = (store, groupId, sender, ciphertext, options = {}) => runGroup(store, groupId, sender, options, async ({ storage, handle }) => view(await using(new GroupCipher(storage, groupId, handle), cipher => cipher.decrypt(ciphertext))));
