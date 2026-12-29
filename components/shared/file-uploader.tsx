"use client";

import { useId } from "react";
import { useDropzone, type Accept } from "react-dropzone";
import { CloudUpload } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

type FileUploaderProps = {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
  description?: string;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${Number((bytes / (1024 * 1024)).toFixed(2))} MB`;
}

export function FileUploader({
  onFiles,
  accept,
  multiple = false,
  maxSize = DEFAULT_MAX_FILE_SIZE,
  maxFiles,
  disabled = false,
  className,
  label = "Drag files here or browse",
  description,
}: FileUploaderProps) {
  const id = useId();
  const helpId = `file-uploader-help-${id}`;
  const errorsId = `file-uploader-errors-${id}`;
  const safeMaxSize = Number.isFinite(maxSize) && maxSize > 0 ? maxSize : DEFAULT_MAX_FILE_SIZE;
  let safeMaxFiles: number | undefined;
  if (!multiple) safeMaxFiles = 1;
  else if (Number.isSafeInteger(maxFiles) && (maxFiles ?? 0) > 0) safeMaxFiles = maxFiles;
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
    fileRejections,
  } = useDropzone({
    accept,
    multiple,
    maxSize: safeMaxSize,
    maxFiles: safeMaxFiles,
    disabled,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) onFiles(acceptedFiles);
    },
  });

  const rejectionMessages = fileRejections.map(({ file, errors }) => ({
    name: file.name,
    messages: errors.map((error) => error.message),
  }));
  const describedBy = [
    description ? helpId : null,
    rejectionMessages.length ? errorsId : null,
  ].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0 space-y-2">
      <div
        {...getRootProps({
          role: "button",
          "aria-label": label,
          "aria-disabled": disabled,
          "aria-describedby": describedBy,
        })}
        className={cn(
          "flex min-h-36 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          isDragActive && !isDragReject && "border-primary bg-primary/5",
          isDragReject && "border-destructive bg-destructive/5",
          !isDragActive && "hover:border-primary/60 hover:bg-primary/5",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <input {...getInputProps()} />
        <CloudUpload aria-hidden="true" className="size-7 text-muted-foreground" />
        <span className="text-sm font-medium">
          {isDragReject
            ? "Some files are not accepted"
            : isDragActive
              ? "Drop files to upload"
              : label}
        </span>
        <span className="text-xs text-muted-foreground">
          {multiple ? "Multiple files supported" : "One file at a time"} · Maximum {formatFileSize(safeMaxSize)} per file
          {multiple && safeMaxFiles ? ` · Up to ${safeMaxFiles} ${safeMaxFiles === 1 ? "file" : "files"}` : ""}
        </span>
      </div>
      {description ? (
        <p id={helpId} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {rejectionMessages.length > 0 ? (
        <ul id={errorsId} role="alert" className="space-y-1 text-xs text-destructive">
          {rejectionMessages.map(({ name, messages }, index) => (
            <li key={`${name}-${index}`}>
              <span className="font-medium">{name}:</span> {messages.join(", ")}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
