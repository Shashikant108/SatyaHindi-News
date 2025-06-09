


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
//       onChange(editorRef.current.innerHTML);
//     }
//   };

//   const clearFormattingCompletely = () => {
//   if (!editorRef.current) return;

//   const plainText = editorRef.current.innerText; // Gets only visible text, removes tags/styles
//   editorRef.current.innerHTML = `${plainText}`; // Put clean text in a div
//   onChange(editorRef.current.innerHTML); // Update parent with cleaned HTML
// };


//   return ( 
//     <div>
//       <Toolbar execCommand={execCommand} clearFormatting={clearFormattingCompletely} />

//       <div
//         ref={editorRef}
//         contentEditable
//         suppressContentEditableWarning
//         className="border p-2  min-h-[150px] contenteditable-editor"
//         onInput={(e) => onChange(e.currentTarget.innerHTML)}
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
