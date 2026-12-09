/**
 * Reads the few PreKeySignalMessage fields an operation needs before it runs,
 * so the right pre-keys can be loaded into the snapshot. The core parses and
 * validates the full message itself; anything unreadable here just means no
 * pre-key is loaded and the core reports the real error.
 */
export type PreKeyHeader = {
    preKeyId?: number;
    signedPreKeyId?: number;
};
export declare const readPreKeyHeader: (message: Uint8Array) => PreKeyHeader;
