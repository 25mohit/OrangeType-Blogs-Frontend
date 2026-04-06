"use client";

import { useEffect, useRef } from "react";

type QuillModule = typeof import("quill");

type HtmlEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    [{ size: ["small", false, "large", "huge"] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link"],
    ["clean"]
  ]
};

export function HtmlEditor({ value, onChange }: HtmlEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<InstanceType<QuillModule["default"]> | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let mounted = true;

    async function loadEditor() {
      if (!containerRef.current || quillRef.current) {
        return;
      }

      const QuillModule = await import("quill");
      const Quill = QuillModule.default;

      if (!mounted || !containerRef.current) {
        return;
      }

      const editorElement = document.createElement("div");
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(editorElement);

      const quill = new Quill(editorElement, {
        theme: "snow",
        modules,
        placeholder: "Write your article with headings, links, highlights, code snippets, and more..."
      });

      if (value) {
        quill.clipboard.dangerouslyPasteHTML(value);
      }

      quill.on("text-change", () => {
        onChangeRef.current(quill.root.innerHTML);
      });

      quillRef.current = quill;
    }

    loadEditor();

    return () => {
      mounted = false;
      quillRef.current = null;
    };
  }, []);

  useEffect(() => {
    const quill = quillRef.current;

    if (!quill) {
      return;
    }

    const currentHtml = quill.root.innerHTML;

    if (value !== currentHtml) {
      const selection = quill.getSelection();
      quill.clipboard.dangerouslyPasteHTML(value || "");

      if (selection) {
        quill.setSelection(selection);
      }
    }
  }, [value]);

  return (
    <div className="editor-shell rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
      <div ref={containerRef} />
    </div>
  );
}
