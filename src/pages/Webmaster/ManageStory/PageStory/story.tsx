
import { useState, FC, useEffect } from "react";
import { Input, Checkbox, message } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
// import { createQueryString } from "../../../../utils/helpers";

// interface StoryData {
//   key: string;
//   title: string;
// }
const VITE_BASE_API_URL = import.meta.env.VITE_BASE_API_URL;


interface PageStoryProps {
  blockData: any | null;
  setOpenDrawer: any
  pageId:any
}



const Story: FC<PageStoryProps> = ({ blockData, setOpenDrawer,pageId }) => {
  
  const [selectedStories, setSelectedStories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [storyData, setStory] = useState<any[]>([]);
  const [editInfo, setEditInfo] = useState<any []>([]);
  const block = blockData.layout[0];
  
  const filteredStories = storyData.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchActiveStory = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `/story/active-story-list`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response?.status === 1) {
        setStory(response.payload.data);
      } else {
        message.error(response?.message);
      }
    } catch (error) {
      message.error("Error fetching stories");
    }
  };

  useEffect(() => {
    fetchActiveStory();
  }, []);

  const handleSelectStory = (story: any, checked: boolean) => {
    if (checked) {
      if (!selectedStories.some((s:any) => s.ID === story.ID) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, story]);
      }
    } else {
      setSelectedStories((prev) => prev.filter((item:any) => item.ID !== story.ID));
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const { source , destination } = result;

    if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
      const storyToAdd:any = filteredStories[source.index];
      if (storyToAdd && !selectedStories.some((s:any) => s.ID === storyToAdd.ID) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, storyToAdd]);
      }
    }

    if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
      const reorderedList = Array.from(selectedStories);
      const [movedItem] = reorderedList.splice(source.index, 1);
      reorderedList.splice(destination.index, 0, movedItem);
      setSelectedStories(reorderedList);
    }

    if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
      setSelectedStories((prev) => prev.filter((s:any) => s.ID !== selectedStories[source.index].ID));
    }
  };

  const handleSave = async () => {
    try {
      if (!block?.locationId) {
        message.error("Location ID is missing!");
        return;
      }
  
      const locationId = block.locationId;
      const groupedStories = [
        {
          locationId: locationId,
          story: selectedStories.map((story: any) => ({
            storyId: story.ID,
            image: story.image,
            title: story.titleLng,
            redirect_url: `${VITE_BASE_API_URL}/${story.categorySlug}/${story.storySlug}/${story.ID}`,
            priority: story.priority || 1,
          })),
        },
      ];
      const finalData = { locations: groupedStories };
     
      const isEditMode = Array.isArray(editInfo) && editInfo.length > 0;
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: isEditMode ? `/block/block-story-update?pageId=${pageId}` : `/block/block-story?pageId=${pageId}`,
        init: {
          method: isEditMode ? "PUT" : "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(finalData),
        },
      });
  
      if (response.status==1) {
        message.success(response.message);
        setOpenDrawer(false);
        setSelectedStories([])

      }
    } catch (error) {
      console.error("Validation Error:", error);
      message.error("Please fill all required fields!");
    }
  };


  const fetchPageStoryDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `/story/page-story-details?pageId=${pageId}&blockId=${block.blockId}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1) {
        setSelectedStories(response.payload.data);
        setEditInfo(response.payload.data);

      } else {
        console.error("Blocks is not an array");
      }


    } catch (error) {
      console.error("Error fetching active blocks:", error);
    }
  };


  useEffect(()=>{
    fetchPageStoryDetails();
  },[block.blockId])
  
  return (
    <>
      <p className="text-gray-600 font-medium mb-3">
        You need to choose {block.contentCount} stories for this block
      </p>

      <Input
        placeholder="Search story..."
        allowClear
        type="search"
        className="w-[49%] mb-3"
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Story List */}
          <Droppable droppableId="storyList">
            {(provided) => (
              <div
                className="flex-1 p-4 border rounded-lg shadow-md bg-white"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <h3 className="text-lg font-semibold mb-2">Story List</h3>
                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-gray-300">
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Select</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Title</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStories.map((story:any, index) => (
                      <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}>
                        {(provided, snapshot) => (
                          <tr
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`cursor-grab p-2 border ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : ""
                              }`}
                          >
                            <td className="p-2">
                              <Checkbox
                                checked={selectedStories.some((s:any) => s.ID === story.ID)}
                                onChange={(e) => handleSelectStory(story, e.target.checked)}
                              />
                            </td>
                            <td className="p-2 pt-3 pb-3  ">{story.titleLng}</td>
                          </tr>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </tbody>
                </table>
              </div>
            )}
          </Droppable>

          {/* Selected Stories */}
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
                    {selectedStories.map((story:any, index) => (
                      <>
                        <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}>
                          {(provided, snapshot) => (


                            <tr
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`cursor-grab p-2 border ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : "bg-white"
                                }`}
                            >



                              <td className="p-2 pt-3 pb-3">{story.titleLng}</td>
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
                      </>
                    ))}
                    {provided.placeholder}
                  </tbody>
                </table>

                <div className="flex justify-end mt-2">

                  <button
                    type="button"
                    className={`btn ${selectedStories.length === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                    disabled={selectedStories.length === 0}
                    onClick={handleSave}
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







