/**
 * Retry utility for Gemini API calls with exponential backoff
 * Handles 503 (Service Unavailable) errors and other transient failures
 */

interface RetryOptions {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffMultiplier?: number;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
    maxRetries: 3,
    initialDelay: 1000, // 1 second
    maxDelay: 10000, // 10 seconds
    backoffMultiplier: 2
};

/**
 * Checks if an error is a retryable error (503 Service Unavailable)
 */
function isRetryableError(error: unknown): boolean {
    if (error && typeof error === "object" && "status" in error) {
        const status = (error as { status?: number }).status;
        // Retry on 503 (Service Unavailable) and 429 (Too Many Requests)
        return status === 503 || status === 429;
    }

    // Check error message for overload indicators
    if (error instanceof Error) {
        const message = error.message.toLowerCase();
        return (
            message.includes("overloaded") ||
            message.includes("unavailable") ||
            message.includes("try again later") ||
            message.includes("503")
        );
    }

    return false;
}

/**
 * Extracts error message from various error types
 */
function extractErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }
    if (error && typeof error === "object" && "message" in error) {
        return String((error as { message: unknown }).message);
    }
    return "Unknown error occurred";
}

/**
 * Sleep utility for delays
 */
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 * @param fn - The async function to retry
 * @param options - Retry configuration options
 * @returns The result of the function
 * @throws The last error if all retries are exhausted
 */
export async function retryWithBackoff<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const config = { ...DEFAULT_OPTIONS, ...options };
    let lastError: unknown;
    let delay = config.initialDelay;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            // If it's not a retryable error, throw immediately
            if (!isRetryableError(error)) {
                throw error;
            }

            // If we've exhausted all retries, throw the last error
            if (attempt === config.maxRetries) {
                throw new Error(
                    `Service temporarily unavailable. Please try again in a few moments. (Attempts: ${attempt + 1}/${config.maxRetries + 1})`
                );
            }

            // Log retry attempt
            console.warn(
                `Gemini API retry attempt ${attempt + 1}/${config.maxRetries} after ${delay}ms delay`,
                {
                    error: extractErrorMessage(error)
                }
            );

            // Wait before retrying with exponential backoff
            await sleep(Math.min(delay, config.maxDelay));
            delay *= config.backoffMultiplier;
        }
    }

    // This should never be reached, but TypeScript needs it
    throw lastError;
}


