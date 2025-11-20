export interface GenerateResponsePayload {
    text?: string;
    error?: string;
    details?: string;
}

export interface GenerateRequestFile {
    path: string;
    name: string;
    mimeType: string;
    size: number;
}

export type UploadStatus = "uploading" | "ready" | "error" | "removing";

export interface UploadedSourceFile {
    id: string;
    name: string;
    mimeType: string;
    size: number;
    status: UploadStatus;
    path?: string;
    errorMessage?: string;
}

export interface CreateUploadUrlResult {
    signedUrl: string;
    path: string;
}
