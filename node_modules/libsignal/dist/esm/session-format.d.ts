/**
 * The session row formats this package reads and writes, for hosts that need
 * to inspect or convert stored rows outside an operation (for example to move
 * a session to a new address).
 */
import type { LegacySnapshotSession } from 'baileys-core';
import { type LegacySessionRecord } from './legacy-session.js';
import type { StoredSession } from './store.js';
export { entryRegistrationId, hasOpenLegacySession, isLegacySessionRecord, legacySkippedKeyLimit, pickOpenLegacySession, type LegacySessionEntry, type LegacySessionRecord } from './legacy-session.js';
export { fromTypedRecord, toTypedRecord } from './legacy-session-codec.js';
/** A core legacy projection as the JSON row 6.x reads, keeping the backlog limit. */
export declare const toStoredSession: ({ record, skippedKeyLimit }: LegacySnapshotSession) => LegacySessionRecord;
/** Does a stored row, in either format, hold a session that can send? */
export declare const hasOpenSession: (stored: StoredSession | null | undefined) => boolean;
