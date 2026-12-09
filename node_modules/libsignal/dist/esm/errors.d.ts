/**
 * Stable error codes. Branch on `error.code`, not on the message: messages
 * carry the core's detail and may change between releases.
 */
export type SignalErrorCode = 
/** The store's `isTrustedIdentity` rejected the peer's identity key. */
'UNTRUSTED_IDENTITY'
/** There is no session to encrypt with, or none that matches the message. */
 | 'NO_SESSION'
/** The message is malformed, fails its MAC, or is too far ahead. */
 | 'INVALID_MESSAGE'
/** The message key was already used: the message was decrypted before. */
 | 'DUPLICATE_MESSAGE'
/** A prekey message names a one-time or signed pre-key the store does not have. */
 | 'MISSING_PRE_KEY'
/** A key or signature has the wrong length or format. */
 | 'INVALID_KEY'
/** A peer's pre-key bundle is malformed or its signature does not verify. */
 | 'INVALID_BUNDLE'
/** The stored session record cannot be read. */
 | 'INVALID_SESSION'
/** A 6.x session record holds more skipped message keys than the core imports. */
 | 'LEGACY_SESSION_IMPORT_LIMIT'
/** The updated session cannot be written in the 6.x JSON shape. */
 | 'LEGACY_FORMAT_UNREPRESENTABLE'
/** A sender-key operation failed: no sender key for the group, or a bad record. */
 | 'SENDER_KEY_ERROR'
/** Anything the categories above do not cover. */
 | 'PROTOCOL_ERROR';
export declare class SignalError extends Error {
    readonly code: SignalErrorCode;
    constructor(code: SignalErrorCode, message: string, options?: {
        cause?: unknown;
    });
}
export declare class UntrustedIdentityError extends SignalError {
    /** The address string the identity was checked for. */
    readonly address: string;
    readonly identityKey: Uint8Array;
    constructor(address: string, identityKey: Uint8Array);
}
export declare const isSignalError: (error: unknown, code?: SignalErrorCode) => error is SignalError;
/**
 * Wraps a core rejection in a {@link SignalError}. The core's text is kept as
 * the message so existing logs stay readable; the original is the `cause`.
 */
export declare const fromCoreError: (error: unknown, fallback?: SignalErrorCode) => SignalError;
