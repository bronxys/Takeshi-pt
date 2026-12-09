import { SessionRecord } from 'baileys-core';
import { hasOpenLegacySession, isLegacySessionRecord } from './legacy-session.js';
import { fromTypedRecord } from './legacy-session-codec.js';
export { entryRegistrationId, hasOpenLegacySession, isLegacySessionRecord, legacySkippedKeyLimit, pickOpenLegacySession } from './legacy-session.js';
export { fromTypedRecord, toTypedRecord } from './legacy-session-codec.js';
/** A core legacy projection as the JSON row 6.x reads, keeping the backlog limit. */
export const toStoredSession = ({ record, skippedKeyLimit }) => {
    const stored = fromTypedRecord(record);
    if (skippedKeyLimit !== undefined)
        stored.skippedMessageKeyLimit = skippedKeyLimit;
    return stored;
};
/** Does a stored row, in either format, hold a session that can send? */
export const hasOpenSession = (stored) => {
    if (!stored)
        return false;
    if (isLegacySessionRecord(stored))
        return hasOpenLegacySession(stored);
    try {
        const record = SessionRecord.deserialize(stored);
        try {
            return record.haveOpenSession();
        }
        finally {
            record.free();
        }
    }
    catch {
        return false;
    }
};
