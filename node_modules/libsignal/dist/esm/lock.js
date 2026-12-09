import { ProtocolAddress } from 'baileys-core';
const queues = new Map();
/** Runs `work` after every earlier job on `key` in this process settles. */
const serialize = async (key, work) => {
    const previous = queues.get(key) ?? Promise.resolve();
    let release;
    const gate = new Promise(resolve => (release = resolve));
    const tail = previous.then(() => gate);
    queues.set(key, tail);
    await previous;
    try {
        return await work();
    }
    finally {
        release();
        if (queues.get(key) === tail)
            queues.delete(key);
    }
};
/**
 * The store's own transaction when it has one, otherwise an in-process queue
 * on the first record, which every operation on the same row names first.
 */
export const withLock = (store, records, work) => {
    if (store.transaction)
        return store.transaction(records, work);
    const [first] = records;
    return first ? serialize(`${first.type}\u0000${first.id}`, work) : work();
};
/** The core's address handle lives in WASM memory and must be freed. */
export const withCoreAddress = async (address, work) => {
    const handle = new ProtocolAddress(address.name, address.deviceId);
    try {
        return await work(handle);
    }
    finally {
        handle.free();
    }
};
export const hasWrites = (writes) => Object.values(writes).some(group => group && Object.keys(group).length > 0);
