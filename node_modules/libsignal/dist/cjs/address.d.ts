/** A peer device: the user part and the device number. */
export type SignalAddress = {
    readonly name: string;
    readonly deviceId: number;
};
export declare const createAddress: (name: string, deviceId: number) => SignalAddress;
/** `name.deviceId`, the id stores key session and identity rows by. */
export declare const addressToString: ({ name, deviceId }: SignalAddress) => string;
/** The inverse of {@link addressToString}. */
export declare const parseAddress: (encoded: string) => SignalAddress;
