/** Maps the persisted libsignal-node 6.x JSON shape to the core's typed legacy model. */
import type { LegacySessionRecordV1 } from 'baileys-core';
import type { LegacySessionRecord } from './legacy-session.js';
/** Legacy on-disk JSON → the bridge's typed model. */
export declare const toTypedRecord: (record: LegacySessionRecord) => LegacySessionRecordV1;
/** The bridge's typed model → legacy on-disk JSON, byte-for-byte comparable. */
export declare const fromTypedRecord: (record: LegacySessionRecordV1) => LegacySessionRecord;
