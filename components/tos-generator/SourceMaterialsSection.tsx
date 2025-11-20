import React, { useState, useRef } from "react";

import type { UploadedSourceFile } from "@/types";

interface SourceMaterialsSectionProps {
    title?: string;
    files: UploadedSourceFile[];
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveFile: (id: string) => void;
    disabled?: boolean;
}

export function SourceMaterialsSection({
    title = "Source Materials (Optional)",
    files,
    onFileChange,
    onRemoveFile,
    disabled = false
}: SourceMaterialsSectionProps) {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Helper function to process files from either drag/drop or file input
    const processFiles = (fileList: FileList) => {
        // Create a synthetic event that matches React.ChangeEvent<HTMLInputElement>
        const syntheticEvent = {
            target: {
                files: fileList,
                value: ""
            }
        } as React.ChangeEvent<HTMLInputElement>;

        onFileChange(syntheticEvent);
    };

    // Handle drag events
    const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        // Check if we're actually leaving the drop zone (not just moving to a child element)
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX;
        const y = e.clientY;
        // Only set dragging to false if mouse is outside the bounds of the drop zone
        if (
            x < rect.left ||
            x >= rect.right ||
            y < rect.top ||
            y >= rect.bottom ||
            (e.relatedTarget instanceof HTMLElement &&
                !e.currentTarget.contains(e.relatedTarget))
        ) {
            setIsDragging(false);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            // Set dropEffect to indicate this is a valid drop target
            e.dataTransfer.dropEffect = "copy";
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (disabled) {
            return;
        }

        const droppedFiles = e.dataTransfer.files;
        if (droppedFiles.length === 0) {
            return;
        }

        // Filter to only PDF files
        const pdfFiles = Array.from(droppedFiles).filter(
            (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
        );

        if (pdfFiles.length === 0) {
            // Could show an error message here
            return;
        }

        // Create a FileList-like object from the filtered files
        // We'll use a DataTransfer object to create a proper FileList
        const dataTransfer = new DataTransfer();
        pdfFiles.forEach((file) => dataTransfer.items.add(file));

        // Process the files
        processFiles(dataTransfer.files);
    };

    return (
        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
            <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 flex items-center space-x-2">
                <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                    2
                </span>
                <span className="truncate">{title}</span>
            </h2>
            <label
                htmlFor="file-upload"
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`mt-1 flex justify-center px-4 sm:px-6 pt-4 sm:pt-5 pb-4 sm:pb-6 border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer ${
                    disabled
                        ? "bg-muted/20 cursor-not-allowed border-border"
                        : isDragging
                          ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                          : "border-border hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]"
                }`}
            >
                <div className="space-y-1 text-center">
                    <svg
                        className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                    >
                        <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <div className="flex text-sm text-muted-foreground justify-center">
                        <span
                            className={`font-medium transition-colors duration-200 ${
                                disabled
                                    ? "text-muted-foreground"
                                    : "text-cyan-400 hover:text-green-400"
                            }`}
                        >
                            Upload files
                        </span>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-muted-foreground">PDF files only</p>
                </div>
                <input
                    ref={fileInputRef}
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    accept=".pdf"
                    onChange={onFileChange}
                    disabled={disabled}
                />
            </label>
            {files.length > 0 && (
                <div className="mt-4">
                    <h3 className="text-sm font-medium text-foreground mb-2">Uploaded files:</h3>
                    <ul
                        role="list"
                        className="border border-border rounded-lg divide-y divide-border bg-card/30 backdrop-blur-sm"
                    >
                        {files.map((file) => (
                            <li
                                key={file.id}
                                className="pl-2 sm:pl-3 pr-2 sm:pr-4 py-2 sm:py-3 flex items-center justify-between text-xs sm:text-sm gap-2"
                            >
                                <div className="w-0 flex-1 flex items-center min-w-0">
                                    <svg
                                        className="flex-shrink-0 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M8 4a3 3 0 00-3 3v4a3 3 0 003 3h4a3 3 0 003-3V7a3 3 0 00-3-3H8zm-1.5 3.5a1.5 1.5 0 113 0v4a1.5 1.5 0 11-3 0v-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div className="ml-1 sm:ml-2 flex-1 w-0 min-w-0">
                                        <p className="truncate text-foreground">{file.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {file.status === "uploading" && "Uploading..."}
                                            {file.status === "removing" && (
                                                <span className="text-cyan-400">Removing...</span>
                                            )}
                                            {file.status === "error" && (
                                                <span className="text-red-500">
                                                    {file.errorMessage ?? "Upload failed"}
                                                </span>
                                            )}
                                            {file.status === "ready" && (
                                                <span className="text-green-400">Ready</span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                                {!disabled && (
                                    <div className="ml-2 sm:ml-4 flex-shrink-0">
                                        <button
                                            onClick={() => onRemoveFile(file.id)}
                                            className="font-medium text-cyan-400 hover:text-red-400 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                                            disabled={
                                                file.status === "uploading" ||
                                                file.status === "removing"
                                            }
                                        >
                                            {file.status === "removing" ? (
                                                <>
                                                    <svg
                                                        className="animate-spin h-4 w-4"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <circle
                                                            className="opacity-25"
                                                            cx="12"
                                                            cy="12"
                                                            r="10"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                        ></circle>
                                                        <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                        ></path>
                                                    </svg>
                                                    <span>Removing...</span>
                                                </>
                                            ) : (
                                                "Remove"
                                            )}
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
