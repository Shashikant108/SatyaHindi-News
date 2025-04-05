import React, { useState, useEffect } from "react";
import { Modal, Input, Button } from "antd";
import * as LucideIcons from "react-icons/lu";
import { LuSearch } from "react-icons/lu";
import { IconBaseProps } from "react-icons";

interface IconPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (iconName: string) => void;
}

export const IconPicker: React.FC<IconPickerProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredIcons, setFilteredIcons] = useState<string[]>([]);

  // Get all Lucide icon names from react-icons (all starting with "Lu")
  const allIconNames = Object.keys(LucideIcons).filter(
    (name) =>
      name.startsWith("Lu") &&
      typeof LucideIcons[name as keyof typeof LucideIcons] === "function"
  );

  useEffect(() => {
    if (searchTerm) {
      const filtered = allIconNames.filter((name) =>
        name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredIcons(filtered);
    } else {
      setFilteredIcons(allIconNames);
    }
  }, [searchTerm]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSelect = (iconName: string) => {
    onSelect(iconName);
    onClose();
  };

  const renderIcon = (iconName: string) => {
    const IconComponent = LucideIcons[
      iconName as keyof typeof LucideIcons
    ] as React.FC<IconBaseProps>;
    return IconComponent ? <IconComponent size={24} /> : null;
  };

  return (
    <Modal
      title="Icon Picker"
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Cancel
        </Button>,
      ]}
      width={700}
    >
      <div className="mb-4">
        <Input
          placeholder="Search icons..."
          value={searchTerm}
          onChange={handleSearch}
          prefix={<LuSearch size={16} />}
          className="w-full"
        />
      </div>

      <div className="max-h-96 overflow-y-auto">
        <div className="grid grid-cols-6 gap-4">
          {filteredIcons.map((iconName) => (
            <div
              key={iconName}
              onClick={() => handleSelect(iconName)}
              className="flex flex-col items-center justify-center p-2 border border-gray-200 rounded cursor-pointer hover:bg-gray-100 transition-colors"
            >
              {renderIcon(iconName)}
              <span className="mt-1 text-xs truncate w-full text-center">
                {iconName}
              </span>
            </div>
          ))}
        </div>

        {filteredIcons.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No icons found matching "{searchTerm}"
          </div>
        )}
      </div>
    </Modal>
  );
};
