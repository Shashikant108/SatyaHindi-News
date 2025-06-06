


import React, { useState } from "react";
import { AiOutlineOrderedList, AiOutlineUnorderedList } from "react-icons/ai";
import { FaStrikethrough } from "react-icons/fa";
import { ImClearFormatting } from "react-icons/im";
import { MdOutlineFormatAlignCenter, MdOutlineFormatAlignLeft, MdOutlineFormatAlignRight } from "react-icons/md";
import { PiTextItalicFill } from "react-icons/pi";

// type ToolbarProps = {
//   execCommand: (command: string, value?: string) => void;
// };

type ToolbarProps = {
  execCommand: (command: string, value?: string) => void;
  clearFormatting: () => any;
};


// function ColorPickerIcon({
//   title,
//   onChange,
//   Icon,
// }: {
//   title: string;
//   onChange: (color: string) => void;
//   Icon: React.ComponentType<{ size?: number }>;
// }) {
//   const inputRef = React.useRef<HTMLInputElement | null>(null);
//   const savedSelection = React.useRef<Range | null>(null);


//   const saveSelection = () => {
//     const sel = window.getSelection();
//     if (sel && sel.rangeCount > 0) {
//       savedSelection.current = sel.getRangeAt(0);
//     }
//   };

//   const restoreSelection = () => {
//     const sel = window.getSelection();
//     if (sel && savedSelection.current) {
//       sel.removeAllRanges();
//       sel.addRange(savedSelection.current);
//     }
//   };

//   const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     restoreSelection(); // restore user selection
//     onChange(e.target.value); // apply the color
//   };

//   return (
//     <div
//       title={title}
//       onMouseDown={saveSelection} // save selection before losing focus
//       onClick={() => inputRef.current?.click()}
//       className="cursor-pointer"
//     >
//       <input
//         type="color"
//         ref={inputRef}
//         onChange={handleColorChange}
//         className="absolute w-0 h-0 opacity-0"
//       />
//       <Icon size={16} />
//     </div>
//   );
// }


export default function Toolbar({ execCommand ,clearFormatting}: ToolbarProps) {
  // const [font, setFont] = useState("");
  const [header, setHeader] = useState("");

  // const onFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  //   const val = e.target.value;
  //   setFont(val);
  //   execCommand("fontName", val);
  // };

  const onHeaderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setHeader(val);
    execCommand("formatBlock", val ? `<h${val}>` : "<p>");
  };



  return (
    <div className="flex flex-wrap gap-3 p-2 border  border-[#ccc]  items-center bg-white">
      <select value={header} onChange={onHeaderChange} className="border px-2 py-1 rounded">
        <option value="">Normal</option>
        {[2, 3, 4, 5, 6].map((h) => (
          <option key={h} value={h}>
            Heading {h}
          </option>
        ))}
      </select>

      {/* <select value={font} onChange={onFontChange} className="border px-2 py-1 rounded">
        {["", "Arial", "Courier New", "Georgia", "Tahoma", "Times New Roman", "Verdana"].map((f) => (
          <option key={f} value={f}>
            {f || "Default Font"}
          </option>
        ))}
      </select> */}

      <button onClick={(e) => { e.preventDefault(); execCommand("bold"); }} title="Bold">B</button>
      <button onClick={(e) => { e.preventDefault(); execCommand("italic"); }} title="Italic">
        <PiTextItalicFill size={16} />
      </button>
      <button onClick={(e) => { e.preventDefault(); execCommand("underline"); }} title="Underline">
        U
      </button>
      <button onClick={(e) => { e.preventDefault(); execCommand("strikeThrough"); }} title="Strikethrough">
        <FaStrikethrough size={16} />
      </button>

      <button onClick={(e) => { e.preventDefault(); execCommand("insertOrderedList"); }} title="Ordered List">
        <AiOutlineOrderedList size={16} />
      </button>
      <button onClick={(e) => { e.preventDefault(); execCommand("insertUnorderedList"); }} title="Unordered List">
        <AiOutlineUnorderedList size={16} />
      </button>

      {/* <ColorPickerIcon
        title="Text Color"
        Icon={MdFormatColorText}
        onChange={(color) => execCommand("foreColor", color)}
      />
      <ColorPickerIcon
        title="Background Color"
        Icon={TbBackground}
        onChange={(color) => execCommand("hiliteColor", color)}
      /> */}

      <button onClick={(e) => { e.preventDefault(); execCommand("justifyLeft"); }} title="Align Left"><MdOutlineFormatAlignLeft size={16} />
      </button>
      <button onClick={(e) => { e.preventDefault(); execCommand("justifyCenter"); }} title="Align Center"><MdOutlineFormatAlignCenter size={16} />
      </button>
      <button onClick={(e) => { e.preventDefault(); execCommand("justifyRight"); }} title="Align Right"><MdOutlineFormatAlignRight size={16} />
      </button>

      <button
        onClick={(e) => {
          e.preventDefault();
          const url = prompt("Enter link URL");
          if (url) execCommand("createLink", url);
        }}
        title="Insert Link"
      >
        🔗
      </button>
      {/* 
      <button
        onClick={(e) => {
          e.preventDefault();
          const url = prompt("Enter image URL");
          if (url) execCommand("insertImage", url);
        }}
        title="Insert Image"
      >
        <FaImage />

      </button> */}

     


      <button onClick={(e) => { e.preventDefault(); clearFormatting(); }} title="Clear All Formatting">
        <ImClearFormatting />
      </button>

    </div>
  );
}



