export class ApiError extends Error {
    status;
    code;
    constructor(status, code, message) {
        super(message);
        this.status = status;
        this.code = code;
    }
}
export function safeError(error) {
    if (error instanceof ApiError)
        return error;
    console.error('chronos_request_failed', { type: error instanceof Error ? error.name : 'unknown' });
    return new ApiError(500, 'internal', 'Le service communautaire est momentanément indisponible.');
}
