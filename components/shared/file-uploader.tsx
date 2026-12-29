"use client";

import { useDropzone, type Accept } from "react-dropzone";
import { CloudUpload } from "lucide-react";
import { cn } from "@/lib/utils";

export function FileUploader({
  onFiles,
  accept,
  multiple = false,
  maxSize = 10 * 1024 * 1024,
  disabled = false,
  className,
  label = "Drag files here or browse",
}: {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
}) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept,
    multiple,
    maxSize,
    disabled,
    onDrop: onFiles,
  });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps({ "aria-label": label })}
        className={cn(
          "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isDragActive ? "border-primary bg-primary/5" : "hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/5 hover:shadow-sm",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <input {...getInputProps()} />
        <CloudUpload aria-hidden="true" className="size-7 text-muted-foreground" />
        <span className="text-sm font-medium">{isDragActive ? "Drop files to upload" : label}</span>
        <span className="text-xs text-muted-foreground">Maximum file size: {Math.round(maxSize / 1024 / 1024)} MB</span>
      </div>
      {fileRejections.length ? (
        <p role="alert" className="text-xs text-destructive">
          {fileRejections.map(({ file, errors }) => `${file.name}: ${errors.map((error) => error.message).join(", ")}`).join("; ")}
        </p>
      ) : null}
    </div>
  );
}
