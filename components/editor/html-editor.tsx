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

const toolbarTooltips: Array<{ selector: string; label: string }> = [
  { selector: ".ql-header .ql-picker-label", label: "Choose a heading style" },
  { selector: ".ql-size .ql-picker-label", label: "Change font size" },
  { selector: "button.ql-bold", label: "Bold text" },
  { selector: "button.ql-italic", label: "Italic text" },
  { selector: "button.ql-underline", label: "Underline text" },
  { selector: "button.ql-strike", label: "Strikethrough text" },
  { selector: ".ql-color .ql-picker-label", label: "Change text color" },
  { selector: ".ql-background .ql-picker-label", label: "Highlight text background" },
  { selector: "button.ql-list[value='ordered']", label: "Create numbered list" },
  { selector: "button.ql-list[value='bullet']", label: "Create bulleted list" },
  { selector: ".ql-align .ql-picker-label", label: "Set text alignment" },
  { selector: "button.ql-blockquote", label: "Insert blockquote" },
  { selector: "button.ql-code-block", label: "Insert code block" },
  { selector: "button.ql-link", label: "Add or edit link" },
  { selector: "button.ql-clean", label: "Clear formatting" }
];

export function HtmlEditor({ value, onChange }: HtmlEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<InstanceType<QuillModule["default"]> | null>(null);
  const onChangeRef = useRef(onChange);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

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

      const toolbar = editorElement.querySelector(".ql-toolbar");

      if (toolbar && toolbar.parentElement) {
        const toolbarScroller = document.createElement("div");
        toolbarScroller.className = "editor-toolbar-scroll";
        toolbar.parentElement.insertBefore(toolbarScroller, toolbar);
        toolbarScroller.appendChild(toolbar);

        const tooltip = document.createElement("div");
        tooltip.className = "editor-floating-tooltip";
        document.body.appendChild(tooltip);
        tooltipRef.current = tooltip;

        const showTooltip = (event: Event) => {
          const target = event.currentTarget;

          if (!(target instanceof HTMLElement) || !tooltipRef.current) {
            return;
          }

          const label = target.dataset.tooltip || target.getAttribute("aria-label") || "";

          if (!label) {
            return;
          }

          const rect = target.getBoundingClientRect();
          tooltipRef.current.textContent = label;
          tooltipRef.current.style.left = `${rect.left + rect.width / 2}px`;
          tooltipRef.current.style.top = `${rect.top - 10}px`;
          tooltipRef.current.dataset.visible = "true";
        };

        const hideTooltip = () => {
          if (tooltipRef.current) {
            tooltipRef.current.dataset.visible = "false";
          }
        };

        const pickerTargets = toolbar.querySelectorAll(".ql-picker, .ql-picker-label, .ql-picker-options");

        pickerTargets.forEach((target) => {
          target.addEventListener("mousedown", (event) => {
            event.stopPropagation();
          });

          target.addEventListener(
            "touchstart",
            (event) => {
              event.stopPropagation();
            },
            { passive: true }
          );

          target.addEventListener("click", (event) => {
            event.stopPropagation();
          });
        });

        toolbarTooltips.forEach(({ selector, label }) => {
          const target = toolbar.querySelector(selector);

          if (target instanceof HTMLElement) {
            target.setAttribute("aria-label", label);
            target.dataset.tooltip = label;
            target.addEventListener("mouseenter", showTooltip);
            target.addEventListener("mouseleave", hideTooltip);
            target.addEventListener("focus", showTooltip);
            target.addEventListener("blur", hideTooltip);
          }
        });
      }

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
      if (tooltipRef.current) {
        tooltipRef.current.remove();
        tooltipRef.current = null;
      }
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
