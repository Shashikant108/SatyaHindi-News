
import { useState, FC } from "react";
import { Input, Table, Checkbox } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

interface StoryData {
  key: string;
  title: string;
}

interface PageStoryProps {
  record: any | null;
  setOpenDrawer: any
}

const Story: FC<PageStoryProps> = ({record,setOpenDrawer}) => {

  console.log(record,setOpenDrawer)
  const [selectedStories, setSelectedStories] = useState<StoryData[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const storyData: StoryData[] = Array.from({ length: 20 }, (_, i) => ({
    key: i.toString(),
    title: `Story ${i + 1}`,
  }));

  const filteredStories = storyData.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectStory = (story: StoryData, checked: boolean) => {
    if (checked) {
      if (!selectedStories.some((s) => s.key === story.key) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, story]);
      }
    } else {
      setSelectedStories((prev) => prev.filter((item) => item.key !== story.key));
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;

    if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
      const reorderedList = Array.from(selectedStories);
      const [movedItem] = reorderedList.splice(source.index, 1);
      reorderedList.splice(destination.index, 0, movedItem);
      setSelectedStories(reorderedList);
    }

    if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
      const storyToAdd = filteredStories[source.index];
      if (!selectedStories.some((s) => s.key === storyToAdd.key) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, storyToAdd]);
      }
    }

    if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
      setSelectedStories((prev) => prev.filter((s) => s.key !== selectedStories[source.index].key));
    }
  };

  return (
    <>
      <p className="text-gray-600 font-medium mb-3">
        You need to choose 10 stories for this block
      </p>

      <div className="mb-3">
        <Input
          placeholder="Search story..."
          allowClear
          type="search"
          className="w-[49%]"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col md:flex-row gap-6">
          <Droppable droppableId="storyList" isDropDisabled={false}>
            {(provided) => (
              <div
                className="flex-1 p-4 border rounded-lg shadow-md bg-white"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <h3 className="text-lg font-semibold mb-2">Story List</h3>
                <Table
                  columns={[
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
                    {
                      title: "Title",
                      dataIndex: "title",
                      key: "title",
                      render: (text, record, index) => (
                        <Draggable key={record.key} draggableId={record.key} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`cursor-grab p-2 ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : ""
                                }`}
                            >
                              {text}
                            </div>
                          )}
                        </Draggable>
                      ),
                    },
                  ]}
                  dataSource={filteredStories}
                  pagination={{ pageSize: 8 }}
                  size="small"
                />
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <Droppable droppableId="selectedStories">
            {(provided) => (
              <div
                className="flex-1 p-4 border rounded-lg shadow-md bg-white"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <h3 className="text-lg font-semibold mb-2">Selected Stories</h3>
                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-gray-300">

                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Title</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStories.map((story, index) => (
                      <Draggable key={story.key} draggableId={story.key} index={index}>
                        {(provided, snapshot) => (
                          <tr
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`cursor-grab transition-all duration-200 ease-in-out ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : "bg-white   border-b  border-gray-300"
                              }`}
                          >
                            <td className="p-2 pt-3 pb-3">{story.title}</td>
                            <td className="p-2">
                              <AiOutlineDelete
                                className="cursor-pointer"
                                size={20}
                                color="red"
                                onClick={() => handleSelectStory(story, false)}
                              />
                            </td>
                          </tr>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </tbody>
                </table>

                <div className="mt-4 flex justify-end">

                  <button
                    type="button"
                    className={`btn ${selectedStories.length === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                    disabled={selectedStories.length === 0}
                  >
                    Save
                  </button>

                </div>
              </div>
            )}
          </Droppable>
        </div>
      </DragDropContext>
    </>
  );
};

export default Story;
