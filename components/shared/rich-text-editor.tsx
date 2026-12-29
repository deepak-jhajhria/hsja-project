"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Button } from "@/components/ui/button";

export function RichTextEditor({
  content = "",
  onChange,
  placeholder = "Write something...",
  editable = true,
}: {
  content?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  editable?: boolean;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: [StarterKit, Placeholder.configure({ placeholder })],
    content,
    onUpdate: ({ editor: current }) => onChange?.(current.getHTML()),
    editorProps: {
      attributes: {
        class: "prose prose-sm min-h-48 max-w-none p-4 text-sm leading-7 text-foreground outline-none dark:prose-invert",
      },
    },
  });

  if (!editor) {
    return <div className="min-h-48 animate-pulse rounded-xl border bg-muted/30" />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {editable ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/30 p-2">
          <Button type="button" size="sm" variant={editor.isActive("bold") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleBold().run()}>Bold</Button>
          <Button type="button" size="sm" variant={editor.isActive("italic") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</Button>
          <Button type="button" size="sm" variant={editor.isActive("bulletList") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</Button>
          <Button type="button" size="sm" variant={editor.isActive("orderedList") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleOrderedList().run()}>Numbered list</Button>
        </div>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}
