


import { useRef, useEffect } from "react";
import Toolbar from "./EditorToolbar";

type CustomEditorProps = {
  value: string;
  onChange: (val: string) => void;
};

export default function CustomEditor({ value, onChange }: CustomEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (editorRef.current) {
      const safeValue = value || "";
      if (editorRef.current.innerHTML !== safeValue) {
        editorRef.current.innerHTML = safeValue;
      }
    }
  }, [value]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div>
      <Toolbar execCommand={execCommand} />
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="border p-2 rounded min-h-[150px] contenteditable-editor"
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
