"use client";

import React, { useMemo, useState } from "react";

import { createSourceUploadUrlAction, deleteSourceFileAction } from "@/app/actions/file-actions";
import type { Quiz, UploadedSourceFile } from "@/types";
import { ErrorDisplay } from "@/components/tos-generator/ErrorDisplay";
import { QuestionsDisplay } from "@/components/tos-generator/QuestionsDisplay";
import { SourceMaterialsSection } from "@/components/tos-generator/SourceMaterialsSection";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { FeatureHeader } from "@/components/layout/FeatureHeader";
import OutputCard from "@/components/layout/OutputCard";
import { FeatureHelpButton } from "@/components/layout/FeatureHelpButton";
import { QUIZ_GENERATOR_INSTRUCTIONS } from "@/constants/feature-instructions";
import { Copy, Check as CheckIcon } from "lucide-react";

interface ApiQuizResponse {
    quiz?: Quiz;
    error?: string;
    details?: string;
}

const QUIZ_DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

const buildQuizMarkdown = (quiz: Quiz): string => {
    if (!quiz.questions.length) return "";

    const letter = ["A", "B", "C", "D"];

    const questionsSection = quiz.questions
        .map((q, index) => {
            const options = q.choices
                .map((choice, i) => `- ${letter[i]}. ${choice.text}`)
                .join("\n");
            const correctIndex = q.choices.findIndex((c) => c.isCorrect);
            const correctLetter = correctIndex >= 0 ? letter[correctIndex] : "?";

            return `### Question ${index + 1}\n\n${q.question}\n\n${options}\n\n**Answer:** ${correctLetter}`;
        })
        .join("\n\n");

    const openEndedSection = quiz.openEndedQuestion
        ? `\n\n---\n\n## Open-Ended Question\n\n${quiz.openEndedQuestion.question}\n\n**Recommended Answer:**\n\n${quiz.openEndedQuestion.recommendedAnswer}\n`
        : "";

    return `# ${quiz.title}\n\n${questionsSection}${openEndedSection}`;
};

const QuizGeneratorPage: React.FC = () => {
    const [files, setFiles] = useState<UploadedSourceFile[]>([]);
    const [numQuestions, setNumQuestions] = useState<string>("5");
    const [difficulty, setDifficulty] = useState<string>("Medium");
    const [includeOpenEnded, setIncludeOpenEnded] = useState<boolean>(false);

    const [generatedQuiz, setGeneratedQuiz] = useState<Quiz | null>(null);
    const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
    const [quizError, setQuizError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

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

    const quizMarkdown = useMemo(
        () => (generatedQuiz ? buildQuizMarkdown(generatedQuiz) : ""),
        [generatedQuiz]
    );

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
                console.error("Quiz file upload failed", error);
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

    const handleGenerateQuiz = async () => {
        setQuizError(null);

        const questionCount = parseInt(numQuestions, 10);
        if (!questionCount || questionCount <= 0) {
            setQuizError("Please enter a valid number of questions (at least 1).");
            return;
        }
        if (!readyFiles.length) {
            setQuizError("Please upload at least one presentation PDF.");
            return;
        }
        if (uploadingFiles) {
            setQuizError("Please wait for all file uploads to finish.");
            return;
        }
        if (hasErroredFiles) {
            setQuizError("Remove or re-upload files that failed before generating.");
            return;
        }

        setIsGeneratingQuiz(true);
        setGeneratedQuiz(null);

        try {
            const response = await fetch("/api/quiz", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    files: readyFiles.map((file) => ({
                        path: file.path,
                        name: file.name,
                        mimeType: file.mimeType,
                        size: file.size
                    })),
                    numQuestions: questionCount,
                    difficulty,
                    includeOpenEnded
                })
            });

            const raw = await response.text();
            let parsed: ApiQuizResponse;
            try {
                parsed = raw ? (JSON.parse(raw) as ApiQuizResponse) : {};
            } catch (error) {
                console.error("Failed to parse quiz API response", { raw, error });
                throw new Error(
                    "The quiz generation service returned an unexpected response. Please try again."
                );
            }

            if (!response.ok) {
                throw new Error(
                    parsed.error ||
                        parsed.details ||
                        `Quiz API request failed (status ${response.status})`
                );
            }

            if (!parsed.quiz || !parsed.quiz.questions.length) {
                throw new Error(
                    "The quiz generation service returned an empty quiz. Try adjusting your inputs."
                );
            }

            setGeneratedQuiz(parsed.quiz);
            // Trigger points refresh after successful generation
            window.dispatchEvent(new CustomEvent("generation-complete"));
        } catch (error) {
            console.error("Quiz generation error", error);
            setQuizError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred while generating the quiz."
            );
        } finally {
            setIsGeneratingQuiz(false);
        }
    };

    const handleReset = async () => {
        const pathsToDelete = files.flatMap((file) => (file.path ? [file.path] : []));

        if (pathsToDelete.length > 0) {
            await Promise.all(pathsToDelete.map((path) => deleteSourceFileAction(path)));
        }

        setFiles([]);
        setNumQuestions("5");
        setDifficulty("Medium");
        setIncludeOpenEnded(false);
        setGeneratedQuiz(null);
        setQuizError(null);
    };

    return (
        <div className="min-h-screen bg-background">
            <FeatureHeader
                title="Quiz Generator"
                showReset={!!generatedQuiz}
                resetDisabled={isGeneratingQuiz}
                onReset={() => void handleReset()}
                resetLabel="Start Over"
            />
            <main className="max-w-7xl mx-auto py-4 sm:py-6 lg:py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 items-start h-full max-h-[calc(100vh-10rem)]">
                    {/* Input Section */}
                    <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
                            <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 flex items-center space-x-2">
                                <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                                    1
                                </span>
                                <span className="truncate">Quiz Settings</span>
                            </h2>
                            <div className="space-y-3 sm:space-y-4">
                                <div>
                                    <Label className="mb-1 block text-muted-foreground">
                                        Number of Questions
                                    </Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        value={numQuestions}
                                        onChange={(e) => setNumQuestions(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <Label className="mb-1 block text-muted-foreground">
                                        Difficulty
                                    </Label>
                                    <Select
                                        value={difficulty}
                                        onValueChange={(value: string) => setDifficulty(value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select difficulty" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {QUIZ_DIFFICULTIES.map((level) => (
                                                <SelectItem key={level} value={level}>
                                                    {level}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="include-open-ended"
                                        checked={includeOpenEnded}
                                        onCheckedChange={(checked: boolean | "indeterminate") =>
                                            setIncludeOpenEnded(checked === true)
                                        }
                                    />
                                    <Label
                                        htmlFor="include-open-ended"
                                        className="text-sm text-muted-foreground"
                                    >
                                        Include one open-ended question
                                    </Label>
                                </div>
                            </div>
                        </div>

                        <SourceMaterialsSection
                            files={files}
                            onFileChange={handleFileChange}
                            onRemoveFile={removeFile}
                            disabled={isGeneratingQuiz}
                        />

                        <ErrorDisplay tosError={null} questionError={quizError} />

                        <div className="pt-2">
                            <button
                                onClick={handleGenerateQuiz}
                                disabled={isGeneratingQuiz}
                                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                            >
                                {isGeneratingQuiz ? (
                                    <>
                                        <div className="animate-spin -ml-1 mr-3 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                                        Generating Quiz...
                                    </>
                                ) : (
                                    "Generate Quiz"
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Output Section */}
                    <OutputCard
                        title="Generated Quiz"
                        actionButtons={
                            generatedQuiz ? (
                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!quizMarkdown) return;
                                        try {
                                            await navigator.clipboard.writeText(quizMarkdown);
                                            setCopied(true);
                                            toast.success("Quiz copied to clipboard!");
                                            setTimeout(() => setCopied(false), 2000);
                                        } catch (err) {
                                            console.error("Failed to copy quiz to clipboard", err);
                                            toast.error("Failed to copy quiz to clipboard");
                                        }
                                    }}
                                    disabled={!quizMarkdown || isGeneratingQuiz}
                                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-foreground bg-background/60 hover:bg-background/80 border border-border rounded-lg transition-all duration-200 hover:border-cyan-500/50 hover:shadow-[0_0_10px_rgba(34,211,238,0.2)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border disabled:hover:shadow-none"
                                    title="Copy quiz as markdown"
                                >
                                    {copied ? (
                                        <>
                                            <CheckIcon className="w-4 h-4 text-green-500" />
                                            <span className="text-green-500">Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4" />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                            ) : null
                        }
                    >
                        {isGeneratingQuiz ? (
                            <QuestionsDisplay
                                content=""
                                isLoading
                                loadingMessage="Generating quiz..."
                            />
                        ) : generatedQuiz ? (
                            <div className="space-y-4 max-h-[calc(100vh-18rem)] overflow-y-auto">
                                <QuestionsDisplay content={quizMarkdown} isLoading={false} />
                                {generatedQuiz.openEndedQuestion && (
                                    <div className="mt-6 border-t border-border pt-4">
                                        <h4 className="text-lg font-semibold text-foreground mb-2">
                                            Open-Ended Question
                                        </h4>
                                        <p className="text-sm text-foreground mb-2">
                                            {generatedQuiz.openEndedQuestion.question}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Recommended Answer:
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {generatedQuiz.openEndedQuestion.recommendedAnswer}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <QuestionsDisplay content="" isLoading={false} />
                        )}
                    </OutputCard>
                </div>
            </main>
            <FeatureHelpButton instructions={QUIZ_GENERATOR_INSTRUCTIONS} />
        </div>
    );
};

export default QuizGeneratorPage;
