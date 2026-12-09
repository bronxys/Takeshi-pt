/** A plain Uint8Array over the same memory, so no Buffer leaks out of the API. */
export declare const view: (bytes: Uint8Array) => Uint8Array;
export declare const equalBytes: (a: Uint8Array | null | undefined, b: Uint8Array | null | undefined) => boolean;
