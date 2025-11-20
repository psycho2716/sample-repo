"use server";

import crypto from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateUploadUrlResult } from "@/types";

const SOURCE_FILES_BUCKET = process.env.SUPABASE_SOURCE_BUCKET;

function ensureBucket() {
    if (!SOURCE_FILES_BUCKET) {
        throw new Error("Missing SUPABASE_SOURCE_BUCKET environment variable");
    }
    return SOURCE_FILES_BUCKET;
}

function sanitizeFileName(fileName: string): string {
    return fileName.replace(/[^\w.\-]+/g, "_");
}

export async function createSourceUploadUrlAction(input: {
    fileName: string;
}): Promise<{ data?: CreateUploadUrlResult; error?: string }> {
    const { fileName } = input;

    if (!fileName) {
        return { error: "File name is required" };
    }

    const bucket = ensureBucket();
    const supabase = createAdminClient();

    const sanitizedName = sanitizeFileName(fileName);
    const objectPath = `tos-generator/${crypto.randomUUID()}-${sanitizedName}`;

    const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUploadUrl(objectPath, { upsert: true });

    if (error || !data) {
        return { error: error?.message ?? "Unable to create upload URL" };
    }

    const result: CreateUploadUrlResult = {
        signedUrl: data.signedUrl,
        path: objectPath,
    };

    return { data: result };
}

export async function deleteSourceFileAction(path: string): Promise<{ error?: string }> {
    if (!path) {
        return { error: "File path is required" };
    }

    const bucket = ensureBucket();
    const supabase = createAdminClient();

    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
        return { error: error.message };
    }

    return {};
}

