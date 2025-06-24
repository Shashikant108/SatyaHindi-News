


// import { useRef, useEffect } from "react";
// import Toolbar from "./EditorToolbar";

// type CustomEditorProps = {
//   value: string;
//   onChange: (val: string) => void;
// };

// export default function CustomEditor({ value, onChange }: CustomEditorProps) {
//   const editorRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     if (editorRef.current) {
//       const safeValue = value || "";
//       if (editorRef.current.innerHTML !== safeValue) {
//         editorRef.current.innerHTML = safeValue;
//       }
//     }
//   }, [value]);

//   const execCommand = (command: string, value?: string) => {
//     document.execCommand(command, false, value);
//     editorRef.current?.focus();
//     if (editorRef.current) {
//       const html = editorRef.current.innerHTML;
//       const text = editorRef.current.innerText.trim();
//       onChange(text ? html : "");
//     }
//   };

//   const clearFormattingCompletely = () => {
//     if (!editorRef.current) return;

//     const plainText = editorRef.current.innerText.trim();
//     editorRef.current.innerHTML = plainText ? `${plainText}` : "";
//     onChange(plainText ? `${plainText}` : "");
//   };

//   return (
//     <div>
//       <Toolbar execCommand={execCommand} clearFormatting={clearFormattingCompletely} />

//       <div
//         ref={editorRef}
//         contentEditable
//         suppressContentEditableWarning
//         className="border p-2 min-h-[150px] contenteditable-editor"
//         onInput={(e) => {
//           const html = e.currentTarget.innerHTML;
//           const text = e.currentTarget.innerText.trim();
//           onChange(text ? html : "");
//         }}
//         onClick={(e) => {
//           const target = e.target as HTMLElement;
//           if (target.tagName === "A") {
//             e.preventDefault();
//             const href = target.getAttribute("href");
//             if (href) {
//               window.open(href, "_blank");
//             }
//           }
//         }}
//       />
//     </div>
//   );
// }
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
      const html = editorRef.current.innerHTML;
      const text = editorRef.current.innerText.trim();
      onChange(text ? html : "");
    }
  };

  const clearFormattingCompletely = () => {
    if (!editorRef.current) return;

    const plainText = editorRef.current.innerText.trim();
    editorRef.current.innerHTML = plainText ? `${plainText}` : "";
    onChange(plainText ? `${plainText}` : "");
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    
    // Get plain text from clipboard
    const text = e.clipboardData.getData('text/plain');
    
    // Insert text manually
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    
    const range = selection.getRangeAt(0);
    range.deleteContents();
    
    // Create text node and insert
    const textNode = document.createTextNode(text);
    range.insertNode(textNode);
    
    // Move selection to end of inserted text
    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
    
    // Trigger onChange
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const text = editorRef.current.innerText.trim();
      onChange(text ? html : "");
    }
  };

  return (
    <div>
      <Toolbar execCommand={execCommand} clearFormatting={clearFormattingCompletely} />

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="border p-2 min-h-[150px] contenteditable-editor"
        onInput={(e) => {
          const html = e.currentTarget.innerHTML;
          const text = e.currentTarget.innerText.trim();
          onChange(text ? html : "");
        }}
        onPaste={handlePaste}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.tagName === "A") {
            e.preventDefault();
            const href = target.getAttribute("href");
            if (href) {
              window.open(href, "_blank");
            }
          }
        }}
      />
    </div>
  );
}