"use client";

import { useEffect } from "react";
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
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": placeholder,
      },
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== content) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  useEffect(() => {
    editor?.setEditable(editable);
  }, [editable, editor]);

  if (!editor) {
    return <div aria-label="Loading rich text editor" role="status" className="min-h-48 animate-pulse rounded-xl border bg-muted/30" />;
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {editable ? (
        <div role="group" aria-label="Text formatting" className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/30 p-2">
          <Button type="button" size="sm" variant={editor.isActive("bold") ? "secondary" : "ghost"} aria-pressed={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>Bold</Button>
          <Button type="button" size="sm" variant={editor.isActive("italic") ? "secondary" : "ghost"} aria-pressed={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</Button>
          <Button type="button" size="sm" variant={editor.isActive("bulletList") ? "secondary" : "ghost"} aria-pressed={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</Button>
          <Button type="button" size="sm" variant={editor.isActive("orderedList") ? "secondary" : "ghost"} aria-pressed={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>Numbered list</Button>
          <Button type="button" size="sm" variant="ghost" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>Undo</Button>
          <Button type="button" size="sm" variant="ghost" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>Redo</Button>
        </div>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}
