/** libsignal marks a live session with `closed === -1`. */
const OPEN = -1;
export const isLegacySessionRecord = (value) => typeof value === 'object' && value !== null && !ArrayBuffer.isView(value) && '_sessions' in value;
export const legacySkippedKeyLimit = (record) => {
    const limit = record.skippedMessageKeyLimit;
    return limit !== undefined && Number.isInteger(limit) && limit >= 0 && limit <= 0xffff_ffff ? limit : undefined;
};
/** The entry's own id, or the record's for a pre-v1 shape. */
export const entryRegistrationId = (entry, record) => (typeof entry?.registrationId === 'number' ? entry.registrationId : record.registrationId);
const isUsableEntry = (entry, record) => !!entry && typeof entryRegistrationId(entry, record) === 'number' && !!entry.currentRatchet;
/**
 * The live session state, or undefined when every state is closed (or the
 * record is empty). Mirrors libsignal's `getOpenSession()`.
 */
export const pickOpenLegacySession = (record) => {
    for (const entry of Object.values(record._sessions || {})) {
        if (isUsableEntry(entry, record) && entry.indexInfo?.closed === OPEN) {
            return entry;
        }
    }
    return undefined;
};
export const hasOpenLegacySession = (record) => !!pickOpenLegacySession(record);
