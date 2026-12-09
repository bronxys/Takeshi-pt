import { ProtocolAddress } from 'baileys-core';
import type { SignalAddress } from './address.js';
import type { RecordRef, SignalWrites } from './store.js';
type Lockable = {
    transaction?<T>(records: readonly RecordRef[], work: () => Promise<T>): Promise<T>;
};
/**
 * The store's own transaction when it has one, otherwise an in-process queue
 * on the first record, which every operation on the same row names first.
 */
export declare const withLock: <T>(store: Lockable, records: readonly RecordRef[], work: () => Promise<T>) => Promise<T>;
/** The core's address handle lives in WASM memory and must be freed. */
export declare const withCoreAddress: <T>(address: SignalAddress, work: (handle: ProtocolAddress) => Promise<T>) => Promise<T>;
export declare const hasWrites: (writes: SignalWrites) => boolean;
export {};
