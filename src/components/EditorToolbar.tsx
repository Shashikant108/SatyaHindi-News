


import React, { useState } from "react";
import { AiOutlineOrderedList, AiOutlineUnorderedList } from "react-icons/ai";
import { FaStrikethrough } from "react-icons/fa";
import { ImClearFormatting } from "react-icons/im";
import { MdFormatColorText } from "react-icons/md";
import { PiTextItalicFill } from "react-icons/pi";
import { TbBackground} from "react-icons/tb";

type ToolbarProps = {
  execCommand: (command: string, value?: string) => void;
};

function ColorPickerIcon({
  title,
  onChange,
  Icon,
}: {
  title: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  Icon: React.ComponentType<{ size?: number }>;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div title={title} onClick={() => inputRef.current?.click()} className="cursor-pointer">
      <input
        type="color"
        ref={inputRef}
        onChange={onChange}
        className="absolute w-0 h-0 opacity-0"
      />
      <Icon size={16} />
    </div>
  );
}

export default function Toolbar({ execCommand }: ToolbarProps) {
  const [font, setFont] = useState("");
  const [header, setHeader] = useState("");

  const onFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setFont(val);
    execCommand("fontName", val);
  };

  const onHeaderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setHeader(val);
    execCommand("formatBlock", val ? `<h${val}>` : "<p>");
  };

  return (
    <div className="flex flex-wrap gap-3 p-2 border rounded mb-2 items-center bg-white">
      <select value={header} onChange={onHeaderChange} className="border px-2 py-1 rounded">
        <option value="">Normal</option>
        {[1, 2, 3, 4, 5, 6].map((h) => (
          <option key={h} value={h}>
            Heading {h}
          </option>
        ))}
      </select>

      <select value={font} onChange={onFontChange} className="border px-2 py-1 rounded">
        {["", "Arial", "Courier New", "Georgia", "Tahoma", "Times New Roman", "Verdana"].map((f) => (
          <option key={f} value={f}>
            {f || "Default Font"}
          </option>
        ))}
      </select>

      <button onClick={() => execCommand("bold")} title="Bold">B</button>
      <button onClick={() => execCommand("italic")} title="Italic">
        <PiTextItalicFill size={16} />
      </button>
      <button onClick={() => execCommand("underline")} title="Underline">
        U
      </button>
      <button onClick={() => execCommand("strikeThrough")} title="Strikethrough">
        <FaStrikethrough size={16} />
      </button>

      <button onClick={() => execCommand("insertOrderedList")} title="Ordered List">
        <AiOutlineOrderedList size={16} />
      </button>
      <button onClick={() => execCommand("insertUnorderedList")} title="Unordered List">
        <AiOutlineUnorderedList size={16} />
      </button>

      <ColorPickerIcon title="Text Color" Icon={MdFormatColorText} onChange={(e) => execCommand("foreColor", e.target.value)} />
      <ColorPickerIcon title="Background Color" Icon={TbBackground} onChange={(e) => execCommand("hiliteColor", e.target.value)} />

      <button onClick={() => execCommand("justifyLeft")} title="Align Left">⬅️</button>
      <button onClick={() => execCommand("justifyCenter")} title="Align Center">↔️</button>
      <button onClick={() => execCommand("justifyRight")} title="Align Right">➡️</button>

      <button
        onClick={() => {
          const url = prompt("Enter link URL");
          if (url) execCommand("createLink", url);
        }}
        title="Insert Link"
      >
        🔗
      </button>

      <button
        onClick={() => {
          const url = prompt("Enter image URL");
          if (url) execCommand("insertImage", url);
        }}
        title="Insert Image"
      >
        🖼️
      </button>

      <button onClick={() => execCommand("removeFormat")} title="Clear Formatting"><ImClearFormatting  />
</button>
    </div>
  );
}
