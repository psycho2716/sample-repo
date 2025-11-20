"use client";

import React, { useState, useMemo, useEffect } from "react";
import { INITIAL_TOPICS, INITIAL_COGNITIVE_LEVELS } from "@/constants";
import type {
    Topic,
    CognitiveLevel,
    AppStage,
    GenerateResponsePayload,
    UploadedSourceFile
} from "@/types";
import { GeneralInfoSection } from "@/components/tos-generator/GeneralInfoSection";
import { SourceMaterialsSection } from "@/components/tos-generator/SourceMaterialsSection";
import { TopicBreakdownSection } from "@/components/tos-generator/TopicBreakdownSection";
import { CognitiveLevelsSection } from "@/components/tos-generator/CognitiveLevelsSection";
import { ActionButtons } from "@/components/tos-generator/ActionButtons";
import { ErrorDisplay } from "@/components/tos-generator/ErrorDisplay";
import { TOSDisplay } from "@/components/tos-generator/TOSDisplay";
import { QuestionsDisplay } from "@/components/tos-generator/QuestionsDisplay";
import { createSourceUploadUrlAction, deleteSourceFileAction } from "@/app/actions/file-actions";
import { FeatureHeader } from "@/components/layout/FeatureHeader";
import OutputCard from "@/components/layout/OutputCard";
import { FeatureHelpButton } from "@/components/layout/FeatureHelpButton";
import { TOS_GENERATOR_INSTRUCTIONS } from "@/constants/feature-instructions";

const parseGenerateResponse = async (
    response: Response
): Promise<{ payload: GenerateResponsePayload; rawBody: string }> => {
    const rawBody = await response.text();
    const contentType = response.headers.get("content-type") ?? "";

    if (!rawBody) {
        return { payload: {}, rawBody };
    }

    if (!contentType.toLowerCase().includes("application/json")) {
        console.error("Non-JSON response from /api/generate", {
            status: response.status,
            statusText: response.statusText,
            contentType,
            bodyPreview: rawBody.slice(0, 200)
        });
        throw new Error(
            response.status === 504
                ? "The generation service timed out while creating the content. Please try again."
                : "The generation service returned an unexpected response. Please try again."
        );
    }

    try {
        const payload = JSON.parse(rawBody) as GenerateResponsePayload;
        return { payload, rawBody };
    } catch (parseError) {
        console.error("Failed to parse JSON from /api/generate response", {
            status: response.status,
            statusText: response.statusText,
            bodyPreview: rawBody.slice(0, 200),
            error: parseError
        });
        throw new Error(
            "The generation service returned an unexpected response. Please try again."
        );
    }
};

const TOSGeneratorPage: React.FC = () => {
    // Form state
    const [subjectTitle, setSubjectTitle] = useState("");
    const [totalItems, setTotalItems] = useState<number | string>("");
    const [topics, setTopics] = useState<Topic[]>(INITIAL_TOPICS);
    const [cognitiveLevels, setCognitiveLevels] =
        useState<CognitiveLevel[]>(INITIAL_COGNITIVE_LEVELS);
    const [files, setFiles] = useState<UploadedSourceFile[]>([]);

    // Generation state
    const [generatedTOS, setGeneratedTOS] = useState<string>("");
    const [isGeneratingTOS, setIsGeneratingTOS] = useState(false);
    const [tosError, setTosError] = useState<string | null>(null);

    const [appStage, setAppStage] = useState<AppStage>("TOS_INPUT");
    const [generatedQuestions, setGeneratedQuestions] = useState<string>("");
    const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
    const [questionError, setQuestionError] = useState<string | null>(null);

    const [activeTab, setActiveTab] = useState<"blueprint" | "questions">("blueprint");

    // Computed values
    const topicTotalPercent = useMemo(
        () => topics.reduce((sum, topic) => sum + Number(topic.percentage), 0),
        [topics]
    );
    const cognitiveTotalPercent = useMemo(
        () => cognitiveLevels.reduce((sum, level) => sum + Number(level.percentage), 0),
        [cognitiveLevels]
    );
    const uploadingFiles = useMemo(
        () => files.some((file) => file.status === "uploading"),
        [files]
    );
    const hasErroredFiles = useMemo(() => files.some((file) => file.status === "error"), [files]);
    const readyFiles = useMemo(
        () =>
            files.filter(
                (file): file is UploadedSourceFile & { path: string } =>
                    file.status === "ready" && typeof file.path === "string"
            ),
        [files]
    );

    // Create a stable string of ready file IDs for dependency tracking
    const readyFileIds = useMemo(
        () =>
            readyFiles
                .map((f) => f.id)
                .sort()
                .join(","),
        [readyFiles]
    );

    // Auto-populate topics when files are uploaded
    useEffect(() => {
        // Only auto-populate if there are ready files
        if (readyFiles.length > 0) {
            const readyFileNames = readyFiles.map((file) => file.name);
            const extractedTopicNames = readyFileNames.map((fileName) =>
                extractTopicNameFromFileName(fileName)
            );

            // Check if topics are in initial state (single empty topic) or all empty
            const isInitialState = topics.length === 1 && !topics[0].name;
            const allEmpty = topics.every((topic) => !topic.name);

            // Check if current topics match the extracted topic names
            const currentTopicNames = topics.map((topic) => topic.name.trim()).filter(Boolean);
            const topicsMatchFiles =
                currentTopicNames.length === extractedTopicNames.length &&
                currentTopicNames.every((name) => extractedTopicNames.includes(name));

            // Auto-populate if:
            // 1. Topics are empty/initial state, OR
            // 2. Number of topics doesn't match number of files, OR
            // 3. Topic names don't match file names
            if (
                isInitialState ||
                allEmpty ||
                !topicsMatchFiles ||
                topics.length !== readyFiles.length
            ) {
                // Extract topic names from file names (without percentages)
                // Preserve existing percentages only if topic name already exists
                const extractedTopics = readyFileNames.map((fileName, index) => {
                    const topicName = extractTopicNameFromFileName(fileName);
                    const existingTopic = topics.find((t) => t.name.trim() === topicName);
                    return {
                        id: existingTopic?.id || Date.now() + index,
                        name: topicName,
                        percentage: existingTopic?.percentage || ""
                    };
                });

                setTopics(extractedTopics);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [readyFiles.length, readyFileIds]); // Trigger when ready files change

    // Event handlers
    const handleTopicChange = (index: number, field: keyof Topic, value: string | number) => {
        const newTopics = [...topics];
        if (field === "percentage") {
            const strValue = String(value);
            newTopics[index].percentage = strValue === "" ? "" : parseInt(strValue, 10);
        } else if (field === "name") {
            newTopics[index].name = String(value);
        }
        setTopics(newTopics);
    };

    const addTopic = () => {
        setTopics([...topics, { id: Date.now(), name: "", percentage: "" }]);
    };

    const removeTopic = (index: number) => {
        setTopics(topics.filter((_, i) => i !== index));
    };

    // Extract topic name from file name (remove extension, week numbers, etc.)
    const extractTopicNameFromFileName = (fileName: string): string => {
        // Remove file extension
        let topicName = fileName.replace(/\.(pdf|doc|docx)$/i, "");

        // Remove week numbers in parentheses like "(Week 13)" or "(Week 10)"
        topicName = topicName.replace(/\s*\(Week\s+\d+\)/gi, "");

        // Remove other common patterns like "(Week 13)" variations
        topicName = topicName.replace(/\s*\([Ww]eek\s*\d+\)/gi, "");

        // Remove leading/trailing whitespace
        topicName = topicName.trim();

        return topicName;
    };

    const handleCognitiveChange = (index: number, value: string) => {
        const newLevels = [...cognitiveLevels];
        newLevels[index].percentage = value === "" ? "" : parseInt(value, 10);
        setCognitiveLevels(newLevels);
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) {
            return;
        }

        const selectedFiles = Array.from(e.target.files);

        for (const file of selectedFiles) {
            const id =
                typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random()}`;

            setFiles((prev) => [
                ...prev,
                {
                    id,
                    name: file.name,
                    mimeType: file.type || "application/pdf",
                    size: file.size,
                    status: "uploading"
                }
            ]);

            try {
                const { data, error } = await createSourceUploadUrlAction({
                    fileName: file.name
                });

                if (error || !data) {
                    throw new Error(error ?? "Unable to prepare file upload.");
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

                setFiles((prev) =>
                    prev.map((existing) =>
                        existing.id === id
                            ? {
                                  ...existing,
                                  status: "ready",
                                  path: data.path,
                                  errorMessage: undefined
                              }
                            : existing
                    )
                );
            } catch (error) {
                console.error("File upload failed", error);
                setFiles((prev) =>
                    prev.map((existing) =>
                        existing.id === id
                            ? {
                                  ...existing,
                                  status: "error",
                                  errorMessage:
                                      error instanceof Error
                                          ? error.message
                                          : "Upload failed. Please try again."
                              }
                            : existing
                    )
                );
            }
        }

        e.target.value = "";
    };

    const removeFile = async (fileId: string) => {
        // Set status to "removing" to show loading indicator
        setFiles((prev) =>
            prev.map((file) =>
                file.id === fileId ? { ...file, status: "removing" as const } : file
            )
        );

        const fileToRemove = files.find((file) => file.id === fileId);

        try {
            if (fileToRemove?.path) {
                await deleteSourceFileAction(fileToRemove.path);
            }

            // Remove file from state after successful deletion
            setFiles((prev) => prev.filter((file) => file.id !== fileId));
        } catch (error) {
            // If deletion fails, revert status back to previous state
            console.error("Failed to delete file", error);
            setFiles((prev) =>
                prev.map((file) =>
                    file.id === fileId ? { ...file, status: fileToRemove?.status || "ready" } : file
                )
            );
        }
    };

    const handleReset = async () => {
        const pathsToDelete = files.flatMap((file) => (file.path ? [file.path] : []));

        if (pathsToDelete.length > 0) {
            await Promise.all(pathsToDelete.map((path) => deleteSourceFileAction(path)));
        }

        setSubjectTitle("");
        setTotalItems("");
        setTopics(INITIAL_TOPICS);
        setCognitiveLevels(INITIAL_COGNITIVE_LEVELS);
        setFiles([]);
        setGeneratedTOS("");
        setTosError(null);
        setAppStage("TOS_INPUT");
        setGeneratedQuestions("");
        setQuestionError(null);
        setActiveTab("blueprint");
    };

    const handleTOSGenerate = async () => {
        setTosError(null);
        if (topicTotalPercent !== 100) {
            setTosError("Topic percentages must sum to 100.");
            return;
        }
        if (cognitiveTotalPercent !== 100) {
            setTosError("Cognitive level percentages must sum to 100.");
            return;
        }
        if (!subjectTitle.trim() || !totalItems || Number(totalItems) <= 0) {
            setTosError("Please fill in a valid subject title and total items.");
            return;
        }
        if (uploadingFiles) {
            setTosError("Please wait for all file uploads to finish.");
            return;
        }
        if (hasErroredFiles) {
            setTosError("Remove or re-upload files that failed before generating.");
            return;
        }

        setIsGeneratingTOS(true);
        setGeneratedTOS("");

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "tos",
                    subjectTitle,
                    totalItems: Number(totalItems),
                    topics: topics.map((t) => ({ ...t, percentage: Number(t.percentage) || 0 })),
                    cognitiveLevels: cognitiveLevels.map((c) => ({
                        ...c,
                        percentage: Number(c.percentage) || 0
                    })),
                    files: readyFiles.map((file) => ({
                        path: file.path,
                        name: file.name,
                        mimeType: file.mimeType,
                        size: file.size
                    }))
                })
            });

            const { payload } = await parseGenerateResponse(response);

            if (!response.ok) {
                throw new Error(
                    payload.error ||
                        payload.details ||
                        `API request failed (status ${response.status})`
                );
            }

            if (!payload.text || !payload.text.trim()) {
                console.error("TOS generation response missing text payload", payload);
                throw new Error(
                    "The generation service returned an empty Table of Specifications."
                );
            }

            setGeneratedTOS(payload.text);
            setAppStage("TOS_READY");
            setActiveTab("blueprint");
            // Trigger points refresh after successful generation
            window.dispatchEvent(new CustomEvent("generation-complete"));
        } catch (err: unknown) {
            console.error(err);
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : "Failed to generate the Table of Specifications.";
            setTosError(errorMessage);
        } finally {
            setIsGeneratingTOS(false);
        }
    };

    const handleQuestionsGenerate = async () => {
        setQuestionError(null);
        if (uploadingFiles) {
            setQuestionError("Please wait for all file uploads to finish.");
            return;
        }
        if (hasErroredFiles) {
            setQuestionError("Remove or re-upload files that failed before generating.");
            return;
        }
        setIsGeneratingQuestions(true);
        setGeneratedQuestions("");

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "questions",
                    subjectTitle,
                    totalItems: Number(totalItems),
                    tos: generatedTOS,
                    files: readyFiles.map((file) => ({
                        path: file.path,
                        name: file.name,
                        mimeType: file.mimeType,
                        size: file.size
                    }))
                })
            });

            const { payload } = await parseGenerateResponse(response);

            if (!response.ok) {
                throw new Error(
                    payload.error ||
                        payload.details ||
                        `API request failed (status ${response.status})`
                );
            }

            if (!payload.text || !payload.text.trim()) {
                console.error("Question generation response missing text payload", payload);
                throw new Error("The generation service returned empty exam questions.");
            }

            setGeneratedQuestions(payload.text);
            setAppStage("RESULTS");
            setActiveTab("questions");
            // Trigger points refresh after successful generation
            window.dispatchEvent(new CustomEvent("generation-complete"));
        } catch (err: unknown) {
            console.error(err);
            const errorMessage =
                err instanceof Error ? err.message : "Failed to generate exam questions.";
            setQuestionError(errorMessage);
        } finally {
            setIsGeneratingQuestions(false);
        }
    };

    const isFormDisabled = appStage !== "TOS_INPUT" || uploadingFiles;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <FeatureHeader
                title="TOS & Exam Generator"
                showReset={appStage !== "TOS_INPUT"}
                resetDisabled={isGeneratingTOS || isGeneratingQuestions}
                onReset={() => void handleReset()}
                resetLabel="Reset"
            />

            <main className="max-w-7xl mx-auto py-4 sm:py-6 lg:py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 items-start">
                    {/* Input Section */}
                    <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                        <GeneralInfoSection
                            subjectTitle={subjectTitle}
                            totalItems={totalItems}
                            onSubjectTitleChange={setSubjectTitle}
                            onTotalItemsChange={setTotalItems}
                            disabled={isFormDisabled}
                        />

                        <SourceMaterialsSection
                            files={files}
                            onFileChange={handleFileChange}
                            onRemoveFile={removeFile}
                            disabled={isFormDisabled}
                        />

                        <TopicBreakdownSection
                            topics={topics}
                            onTopicChange={handleTopicChange}
                            onAddTopic={addTopic}
                            onRemoveTopic={removeTopic}
                            topicTotalPercent={topicTotalPercent}
                            disabled={isFormDisabled}
                        />

                        <CognitiveLevelsSection
                            cognitiveLevels={cognitiveLevels}
                            onCognitiveChange={handleCognitiveChange}
                            cognitiveTotalPercent={cognitiveTotalPercent}
                            disabled={isFormDisabled}
                        />

                        <ErrorDisplay tosError={tosError} questionError={questionError} />

                        <ActionButtons
                            appStage={appStage}
                            isGeneratingTOS={isGeneratingTOS}
                            isGeneratingQuestions={isGeneratingQuestions}
                            onTOSGenerate={handleTOSGenerate}
                            onQuestionsGenerate={handleQuestionsGenerate}
                            onReset={() => void handleReset()}
                        />
                    </div>

                    {/* Output Section */}
                    <OutputCard title="Generated Table of Specifications" className="h-full">
                        {appStage === "TOS_INPUT" && !isGeneratingTOS ? (
                            <TOSDisplay content="" isLoading={false} />
                        ) : (
                            <div className="flex flex-col flex-1 min-h-0">
                                <div className="border-b border-border">
                                    <nav
                                        className="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto"
                                        aria-label="Tabs"
                                    >
                                        <button
                                            onClick={() => setActiveTab("blueprint")}
                                            className={`${
                                                activeTab === "blueprint"
                                                    ? "border-cyan-500 text-cyan-400"
                                                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                                            } whitespace-nowrap py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200`}
                                        >
                                            Generated Blueprint
                                        </button>
                                        <button
                                            onClick={() => setActiveTab("questions")}
                                            disabled={appStage !== "RESULTS"}
                                            className={`${
                                                activeTab === "questions"
                                                    ? "border-cyan-500 text-cyan-400"
                                                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                                            } whitespace-nowrap py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm disabled:text-muted-foreground disabled:cursor-not-allowed disabled:hover:border-transparent transition-colors duration-200`}
                                        >
                                            Exam Questions
                                        </button>
                                    </nav>
                                </div>
                                <div className="mt-6 overflow-y-auto pr-4 flex-1">
                                    {activeTab === "blueprint" && (
                                        <TOSDisplay
                                            content={generatedTOS}
                                            isLoading={isGeneratingTOS}
                                        />
                                    )}
                                    {activeTab === "questions" && (
                                        <QuestionsDisplay
                                            content={generatedQuestions}
                                            isLoading={isGeneratingQuestions}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </OutputCard>
                </div>
            </main>
            <FeatureHelpButton instructions={TOS_GENERATOR_INSTRUCTIONS} />
        </div>
    );
};

export default TOSGeneratorPage;
