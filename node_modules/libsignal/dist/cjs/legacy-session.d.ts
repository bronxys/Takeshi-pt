/** Session metadata used to decide whether a persisted JS record can send. */
export type LegacySessionEntry = {
    registrationId?: number;
    currentRatchet?: unknown;
    indexInfo?: {
        baseKey?: string;
        closed?: number;
    };
};
export type LegacySessionRecord = {
    _sessions?: {
        [baseKey: string]: LegacySessionEntry | undefined;
    };
    version?: string;
    /** Bounded local retention for a backlog imported by the WASM engine. */
    skippedMessageKeyLimit?: number;
    /**
     * Pre-v1 records carry the id here instead of on each entry. libsignal's
     * deserialize copies it down as a migration, so a record in that shape has
     * live sessions that look unusable until the same thing is done here.
     */
    registrationId?: number;
};
export declare const isLegacySessionRecord: (value: unknown) => value is LegacySessionRecord;
export declare const legacySkippedKeyLimit: (record: LegacySessionRecord) => number | undefined;
/** The entry's own id, or the record's for a pre-v1 shape. */
export declare const entryRegistrationId: (entry: LegacySessionEntry | undefined, record: LegacySessionRecord) => number | undefined;
/**
 * The live session state, or undefined when every state is closed (or the
 * record is empty). Mirrors libsignal's `getOpenSession()`.
 */
export declare const pickOpenLegacySession: (record: LegacySessionRecord) => LegacySessionEntry | undefined;
export declare const hasOpenLegacySession: (record: LegacySessionRecord) => boolean;
