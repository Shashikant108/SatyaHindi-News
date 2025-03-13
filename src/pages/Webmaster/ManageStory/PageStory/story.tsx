
import { useState, FC } from "react";
import { Input, Table, Checkbox, Button } from "antd";
import { AiOutlineDelete } from "react-icons/ai";

interface StoryData {
  key: number;
  title: string;
  content: string;
}

interface PageBlockProps {
  record: any | null;
  setOpenDrawer: any;
}

const Story: FC<PageBlockProps> = ({ record, setOpenDrawer }) => {
  const [selectedStories, setSelectedStories] = useState<StoryData[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const storyData: StoryData[] = Array.from({ length: 20 }, (_, i) => ({
    key: i,
    title: `Story ${i + 1}`,
    content: `This is content for story ${i + 1}`,
  }));

  const filteredStories = storyData.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectStory = (story: StoryData, checked: boolean) => {
    if (checked) {
      if (selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, story]);
      }
    } else {
      setSelectedStories((prev) => prev.filter((item) => item.key !== story.key));
    }
  };

  const columns = [
    {
      title: "Select",
      key: "select",
      render: (_: any, record: StoryData) => (
        <Checkbox
          checked={selectedStories.some((s) => s.key === record.key)}
          onChange={(e) => handleSelectStory(record, e.target.checked)}
        />
      ),
    },
    { title: "Title", dataIndex: "title", key: "title" },
  ];

  const selectedColumns = [
    { title: "Title", dataIndex: "title", key: "title" },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: StoryData) => (
        
          <AiOutlineDelete className="cursor-pointer" size={20} color="red"  onClick={() => handleSelectStory(record, false)}/>
        
      ),
    },
  ];


return (
    <>
      <p className="text-gray-600 font-medium mb-3">
        You need to choose 10 stories for this block
      </p>
  
      {/* Search Input */}
      <div className="mb-3">
        <Input
          placeholder="Search story..."
          allowClear
          type="search"
          className="w-[49%]"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
  
      {/* Table Section */}
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Story List Table */}
        <div className="flex-1 p-4 border rounded-lg shadow-md bg-white">
          <h3 className="text-lg font-semibold mb-2">Story List</h3>
          <Table
            columns={columns}
            dataSource={filteredStories}
            pagination={{ pageSize: 8 }}
            size="small"
          />
        </div>
  
        {/* Selected Stories Table */}
        <div className="flex-1 p-4 border rounded-lg shadow-md bg-white">
          <h3 className="text-lg font-semibold mb-2">Selected Stories</h3>
          <Table
            columns={selectedColumns}
            dataSource={selectedStories}
            pagination={false}
            size="small"
          />
          {/* Save Button */}
          <div className="mt-4 flex justify-end">
            {/* <button 
              className={`px-4 py-2 rounded text-white ${
                selectedStories.length === 0 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
              disabled={selectedStories.length === 0}
            >
              Save
            </button> */}
            <button type="button" className="btn">Save</button>
          </div>
        </div>
        
      </div>
    </>
  );
  


};

export default Story;
