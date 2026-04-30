/**
 * Generates a UUID v4 string.
 *
 * Uses `crypto.randomUUID()` when available (modern browsers with secure context,
 * Node.js 19+). Falls back to a Math.random-based approach otherwise.
 */
export function generateUUID(): string {
    // Try the native Web Crypto API first
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }

    // Fallback for environments where crypto.randomUUID is not available
    // (e.g. older browsers, non-secure contexts, older Node.js versions)
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        (character) => {
            const random = (Math.random() * 16) | 0;
            const value = character === "x" ? random : (random & 0x3) | 0x8;
            return value.toString(16);
        },
    );
}
