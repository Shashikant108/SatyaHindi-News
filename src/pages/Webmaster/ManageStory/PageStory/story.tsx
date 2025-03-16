
import { useState, FC, useEffect } from "react";
import { Input, Checkbox, message, Pagination } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";
// import { createQueryString } from "../../../../utils/helpers";

// interface StoryData {
//   key: string;
//   title: string;
// }
const VITE_BASE_API_URL = import.meta.env.VITE_BASE_API_URL;


interface PageStoryProps {
  blockData: any | null;
  setOpenDrawer: any
  pageId: any
}



const Story: FC<PageStoryProps> = ({ blockData, setOpenDrawer, pageId }) => {

  const [selectedStories, setSelectedStories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [storyData, setStory] = useState<any[]>([]);
  const [editInfo, setEditInfo] = useState<any[]>([]);
  // const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  // const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalImages, setTotalImages] = useState(0);

  const block = blockData.layout[0];
  console.log("storyData", storyData)
  console.log("selectedStories", selectedStories)

  // const filteredStories = storyData.filter((story) =>
  //   story.title.toLowerCase().includes(searchTerm.toLowerCase())
  // );
  const filteredStories = storyData


  const fetchActiveStory = async (searchKey = "") => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }


      const query = createQueryString({
        page: currentPage,
        recPerPage: pageSize,
        searchKeyword: searchKey,
      });
      const response = await featuredFetch<ApiResult<any>>({
        input: `/story/active-story-list?${query}`,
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
        setTotalImages(response.payload.paginationInfo.total);
      } else {
        message.error(response?.message);
      }
    } catch (error) {
      message.error("Error fetching stories");
    }
  };

  useEffect(() => {
    fetchActiveStory();
  }, [searchTerm, currentPage, pageSize]);

  // const handleSelectStory = (story: any, checked: boolean) => {
  //   if (checked) {
  //     if (!selectedStories.some((s: any) => s.ID === story.ID) && selectedStories.length < 10) {
  //       setSelectedStories((prev) => [...prev, story]);
  //     }
  //   } else {
  //     setSelectedStories((prev) => prev.filter((item: any) => item.ID !== story.ID));
  //   }
  // };

  // const handleDragEnd = (result: any) => {
  //   if (!result.destination) return;
  //   const { source, destination } = result;

  //   if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
  //     const storyToAdd: any = filteredStories[source.index];
  //     if (storyToAdd && !selectedStories.some((s: any) => s.ID === storyToAdd.ID) && selectedStories.length < 10) {
  //       setSelectedStories((prev) => [...prev, storyToAdd]);
  //     }
  //   }

  //   if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
  //     const reorderedList = Array.from(selectedStories);
  //     const [movedItem] = reorderedList.splice(source.index, 1);
  //     reorderedList.splice(destination.index, 0, movedItem);
  //     setSelectedStories(reorderedList);
  //   }

  //   if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
  //     setSelectedStories((prev) => prev.filter((s: any) => s.ID !== selectedStories[source.index].ID));
  //   }
  // };

  // const handleSave = async () => {
  //   try {
  //     if (!block?.locationId) {
  //       message.error("Location ID is missing!");
  //       return;
  //     }

  //     const locationId = block.locationId;
  //     const groupedStories = [
  //       {
  //         locationId: locationId,
  //         story: selectedStories.map((story: any) => ({
  //           storyId: story.ID,
  //           image: story.image,
  //           title: story.titleLng,
  //           redirect_url: `${VITE_BASE_API_URL}/${story.categorySlug}/${story.storySlug}/${story.ID}`,
  //           priority: story.priority || 1,
  //         })),
  //       },
  //     ];
  //     const finalData = { locations: groupedStories };

  //     const isEditMode = Array.isArray(editInfo) && editInfo.length > 0;
  //     const response = await featuredFetch<ApiResult<{ message: string }>>({
  //       input: isEditMode ? `/block/block-story-update?pageId=${pageId}` : `/block/block-story?pageId=${pageId}`,
  //       init: {
  //         method: isEditMode ? "PUT" : "POST",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //         },
  //         body: JSON.stringify(finalData),
  //       },
  //     });

  //     if (response.status == 1) {
  //       message.success(response.message);
  //       setOpenDrawer(false);
  //       setSelectedStories([])

  //     }
  //   } catch (error) {
  //     console.error("Validation Error:", error);
  //     message.error("Please fill all required fields!");
  //   }
  // };

  // const handleSelectStory = (story: any, checked: boolean) => {
  //   if (checked) {
  //     if (!selectedStories.some((s: any) => s.ID === story.ID) && selectedStories.length < 10) {
  //       setSelectedStories((prev) => [
  //         ...prev,
  //         { ...story, priority: prev.length + 1 }, 
  //       ]);
  //     }
  //   } else {
  //     setSelectedStories((prev) => {
  //       const filteredStories = prev.filter((item: any) => item.ID !== story.ID);
  //       return filteredStories.map((s, index) => ({ ...s, priority: index + 1 })); 
  //     });
  //   }
  // };

  const handleSelectStory = (story: any, checked: boolean) => {
    if (checked) {
      if (selectedStories.length >= block.contentCount) {
        message.error(`You can select only ${block.contentCount} stories.`)
        return;
      }
      if (!selectedStories.some((s: any) => s.ID === story.ID)) {
        setSelectedStories((prev) => [
          ...prev,
          { ...story, priority: prev.length + 1 },
        ]);
      }
    } else {
      setSelectedStories((prev) => {
        const filteredStories = prev.filter((item: any) => item.ID !== story.ID);
        return filteredStories.map((s, index) => ({ ...s, priority: index + 1 }));
      });
    }
  };


  // const handleDragEnd = (result: any) => {
  //   if (!result.destination) return;
  //   const { source, destination } = result;

  //   if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
  //     const storyToAdd: any = filteredStories[source.index];
  //     if (storyToAdd && !selectedStories.some((s: any) => s.ID === storyToAdd.ID) && selectedStories.length < block.contentCount) {
  //       setSelectedStories((prev) => [
  //         ...prev,
  //         { ...storyToAdd, priority: prev.length + 1 },
  //       ]);
  //     }
  //   }

  //   if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
  //     const reorderedList = Array.from(selectedStories);
  //     const [movedItem] = reorderedList.splice(source.index, 1);
  //     reorderedList.splice(destination.index, 0, movedItem);
  //     setSelectedStories(reorderedList.map((s, index) => ({ ...s, priority: index + 1 })));
  //   }

  //   if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
  //     setSelectedStories((prev) => {
  //       const filteredStories = prev.filter((s: any) => s.ID !== selectedStories[source.index].ID);
  //       return filteredStories.map((s, index) => ({ ...s, priority: index + 1 })); // Update priorities
  //     });
  //   }
  // };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const { source, destination } = result;
  
    if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
      if (selectedStories.length >= block.contentCount) {
        message.error(`You can select only ${block.contentCount} stories.`);
        return;
      }
  
      const storyToAdd: any = filteredStories[source.index];
      if (storyToAdd && !selectedStories.some((s: any) => s.ID === storyToAdd.ID)) {
        setSelectedStories((prev) => [
          ...prev,
          { ...storyToAdd, priority: prev.length + 1 },
        ]);
      }
    }
  
    if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
      const reorderedList = Array.from(selectedStories);
      const [movedItem] = reorderedList.splice(source.index, 1);
      reorderedList.splice(destination.index, 0, movedItem);
      setSelectedStories(reorderedList.map((s, index) => ({ ...s, priority: index + 1 })));
    }
  
    if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
      setSelectedStories((prev) => {
        const filteredStories = prev.filter((s: any) => s.ID !== selectedStories[source.index].ID);
        return filteredStories.map((s, index) => ({ ...s, priority: index + 1 })); // Update priorities
      });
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
            redirect_url: `${VITE_BASE_API_URL}/${story.categorySlug}/${story.storySlug}/${story.ID}.html`,
            priority: story.priority, // Send updated priority
          })),
        },
      ];
      const finalData = { locations: groupedStories };

      console.log("finalData", finalData)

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

      if (response.status == 1) {
        message.success(response.message);
        setOpenDrawer(false);
        setSelectedStories([]);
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


  useEffect(() => {
    fetchPageStoryDetails();
  }, [block.blockId])

  return (
    <>
      <Input
        placeholder="Search story..."
        allowClear
        type="search"
        className="w-[49%] mb-3"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            fetchActiveStory(searchTerm); 
          }
        }}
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
                    {filteredStories.map((story: any, index) => (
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
                                checked={selectedStories.some((s: any) => s.ID === story.ID)}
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
                <div className="mt-5 flex justify-end">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={totalImages}
                    onChange={(page: number, size: number) => {
                      setCurrentPage(page); // Update state
                      setPageSize(size);
                    }}
                    showSizeChanger={false}
                  />
                </div>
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
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Selected Stories</h3>
                  <span className="text-gray-600 font-small ml-[30%]">
                    Only {block.contentCount} stories can be selected.
                  </span>
                </div>


                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-gray-300">
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Title</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStories.map((story: any, index) => (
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







