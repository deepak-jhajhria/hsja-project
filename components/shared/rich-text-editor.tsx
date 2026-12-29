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
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
    ],
    content,
    onUpdate: ({ editor: current }) => onChange?.(current.getHTML()),
    editorProps: {
      attributes: {
        class: "prose prose-sm min-h-40 max-w-none p-3 text-foreground outline-none dark:prose-invert",
      },
    },
  });

  if (!editor) return <div className="min-h-40 animate-pulse rounded-lg border bg-muted/40" />;

  return (
    <div className="overflow-hidden rounded-lg border">
      {editable ? (
        <div className="flex flex-wrap gap-1 border-b bg-muted/30 p-2">
          <Button size="sm" variant={editor.isActive("bold") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleBold().run()}>Bold</Button>
          <Button size="sm" variant={editor.isActive("italic") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</Button>
          <Button size="sm" variant={editor.isActive("bulletList") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</Button>
          <Button size="sm" variant={editor.isActive("orderedList") ? "secondary" : "ghost"} onClick={() => editor.chain().focus().toggleOrderedList().run()}>Numbered list</Button>
        </div>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}
