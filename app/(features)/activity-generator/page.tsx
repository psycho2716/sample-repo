"use client";

import React, { useMemo, useState } from "react";

import {
    createSourceUploadUrlAction,
    deleteSourceFileAction
} from "@/app/actions/file-actions";
import type { Activity, UploadedSourceFile } from "@/types";
import { ErrorDisplay } from "@/components/tos-generator/ErrorDisplay";
import { SourceMaterialsSection } from "@/components/tos-generator/SourceMaterialsSection";
import { TOSDisplay } from "@/components/tos-generator/TOSDisplay";
import { FeatureHeader } from "@/components/layout/FeatureHeader";
import { FeatureHelpButton } from "@/components/layout/FeatureHelpButton";
import { ACTIVITY_GENERATOR_INSTRUCTIONS } from "@/constants/feature-instructions";

interface ActivityApiResponse {
    activity?: Activity;
    error?: string;
    details?: string;
}

const ActivityGeneratorPage: React.FC = () => {
    const [files, setFiles] = useState<UploadedSourceFile[]>([]);
    const [activity, setActivity] = useState<Activity | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const uploadingFiles = useMemo(
        () => files.some((file) => file.status === "uploading"),
        [files]
    );
    const hasErroredFiles = useMemo(
        () => files.some((file) => file.status === "error"),
        [files]
    );
    const readyFiles = useMemo(
        () =>
            files.filter(
                (file): file is UploadedSourceFile & { path: string } =>
                    file.status === "ready" && typeof file.path === "string"
            ),
        [files]
    );

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) {
            return;
        }

        // Only a single presentation file is needed; replace if new one is chosen.
        const file = e.target.files[0];

        if (files.length && files[0].path) {
            await deleteSourceFileAction(files[0].path);
        }
        setFiles([]);

        const id =
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random()}`;

        setFiles([
            {
                id,
                name: file.name,
                mimeType: file.type || "application/pdf",
                size: file.size,
                status: "uploading"
            }
        ]);

        try {
            const { data, error: uploadError } = await createSourceUploadUrlAction({
                fileName: file.name
            });

            if (uploadError || !data) {
                throw new Error(uploadError ?? "Unable to prepare file upload.");
            }

            const uploadResponse = await fetch(data.signedUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": file.type || "application/pdf",
                    "x-upsert": "true"
                },
                body: file
            });

            if (!uploadResponse.ok) {
                throw new Error(
                    `Upload failed with status ${uploadResponse.status}. Please try again.`
                );
            }

            setFiles([
                {
                    id,
                    name: file.name,
                    mimeType: file.type || "application/pdf",
                    size: file.size,
                    status: "ready",
                    path: data.path
                }
            ]);
        } catch (uploadErr) {
            console.error("Activity source upload failed", uploadErr);
            setFiles([
                {
                    id,
                    name: file.name,
                    mimeType: file.type || "application/pdf",
                    size: file.size,
                    status: "error",
                    errorMessage:
                        uploadErr instanceof Error
                            ? uploadErr.message
                            : "Upload failed. Please try again."
                }
            ]);
        } finally {
            e.target.value = "";
        }
    };

    const removeFile = async (fileId: string) => {
        // Set status to "removing" to show loading indicator
        setFiles((prev) =>
            prev.map((file) =>
                file.id === fileId ? { ...file, status: "removing" as const } : file
            )
        );

        const existing = files.find((file) => file.id === fileId);

        try {
            if (existing?.path) {
                await deleteSourceFileAction(existing.path);
            }
            setFiles([]);
        } catch (error) {
            // If deletion fails, revert status back to previous state
            console.error("Failed to delete file", error);
            setFiles((prev) =>
                prev.map((file) =>
                    file.id === fileId
                        ? { ...file, status: existing?.status || "ready" }
                        : file
                )
            );
        }
    };

    const handleGenerate = async () => {
        setError(null);

        if (!readyFiles.length) {
            setError("Please upload a presentation PDF to generate an activity.");
            return;
        }
        if (uploadingFiles) {
            setError("Please wait for the file upload to finish.");
            return;
        }
        if (hasErroredFiles) {
            setError("Remove or re-upload the file before generating.");
            return;
        }

        setIsGenerating(true);
        setActivity(null);

        try {
            const response = await fetch("/api/activity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    files: readyFiles.map((file) => ({
                        path: file.path,
                        name: file.name,
                        mimeType: file.mimeType,
                        size: file.size
                    }))
                })
            });

            const raw = await response.text();
            let parsed: ActivityApiResponse;
            try {
                parsed = raw ? (JSON.parse(raw) as ActivityApiResponse) : {};
            } catch (parseError) {
                console.error("Failed to parse activity API response", { raw, parseError });
                throw new Error(
                    "The activity generation service returned an unexpected response. Please try again."
                );
            }

            if (!response.ok) {
                throw new Error(
                    parsed.error ||
                        parsed.details ||
                        `Activity API request failed (status ${response.status})`
                );
            }

            if (!parsed.activity) {
                throw new Error(
                    "The AI could not generate an activity from the provided document. Try a different file."
                );
            }

            setActivity(parsed.activity);
            // Trigger points refresh after successful generation
            window.dispatchEvent(new CustomEvent("generation-complete"));
        } catch (err) {
            console.error("Activity generation error", err);
            setError(
                err instanceof Error
                    ? err.message
                    : "An unexpected error occurred while generating the activity."
            );
        } finally {
            setIsGenerating(false);
        }
    };

    const handleReset = async () => {
        const pathsToDelete = files.flatMap((file) => (file.path ? [file.path] : []));
        if (pathsToDelete.length > 0) {
            await Promise.all(pathsToDelete.map((path) => deleteSourceFileAction(path)));
        }

        setFiles([]);
        setActivity(null);
        setError(null);
    };

    const renderActivityMarkdown = () => {
        if (!activity) return "";
        const materials = activity.materials.map((m) => `- ${m}`).join("\n");
        const instructions = activity.instructions
            .map((step, index) => `${index + 1}. ${step}`)
            .join("\n");

        return `# ${activity.title}

${activity.description}

## Materials
${materials}

## Instructions
${instructions}
`;
    };

    return (
        <div className="min-h-screen bg-background">
            <FeatureHeader
                title="Activity Generator"
                showReset={!!activity}
                resetDisabled={isGenerating}
                onReset={() => void handleReset()}
                resetLabel="Start Over"
            />

            <main className="max-w-7xl mx-auto py-4 sm:py-6 lg:py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 items-start">
                    {/* Input Section */}
                    <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
                            <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 flex items-center space-x-2">
                                <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                                    1
                                </span>
                                <span className="truncate">Activity Source</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                Upload a presentation or syllabus PDF. The generator will design a
                                hands-on classroom activity based on its core concepts.
                            </p>
                        </div>

                        <SourceMaterialsSection
                            files={files}
                            onFileChange={handleFileChange}
                            onRemoveFile={removeFile}
                            disabled={isGenerating}
                        />

                        <ErrorDisplay tosError={error} questionError={null} />

                        <div className="pt-2">
                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating}
                                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                            >
                                {isGenerating ? (
                                    <>
                                        <div className="animate-spin -ml-1 mr-3 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                                        Generating Activity...
                                    </>
                                ) : (
                                    "Generate Activity"
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Output Section */}
                    <div className="lg:col-span-3 bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card flex flex-col min-h-[calc(100vh-10rem)]">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <h2 className="text-base sm:text-lg font-semibold text-foreground truncate">
                                Generated Activity
                            </h2>
                        </div>
                        <div className="flex-1 overflow-y-auto rounded-lg border border-border bg-background/60 px-3 sm:px-4 py-2 sm:py-3">
                            {isGenerating ? (
                                <TOSDisplay
                                    content=""
                                    isLoading
                                    loadingMessage="Generating activity..."
                                />
                            ) : activity ? (
                                <TOSDisplay
                                    content={renderActivityMarkdown()}
                                    isLoading={false}
                                />
                            ) : (
                                <TOSDisplay content="" isLoading={false} />
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <FeatureHelpButton instructions={ACTIVITY_GENERATOR_INSTRUCTIONS} />
        </div>
    );
};

export default ActivityGeneratorPage;


