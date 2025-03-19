
import { useState, FC, useEffect } from "react";
import { Input, Checkbox, message, Pagination } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";
import { CiImageOn } from "react-icons/ci";
const VITE_BASE_API_URL = import.meta.env.VITE_BASE_API_URL;


interface PageStoryProps {
  blockData: any | null;
  setOpenDrawer: any;
  openDrawer: any;

  pageId: any
  fetchManageStory: any
  setOpenPageBlocks: any
}

const Story: FC<PageStoryProps> = ({ blockData, setOpenDrawer, pageId, openDrawer, setOpenPageBlocks, fetchManageStory, }) => {

  const [selectedStories, setSelectedStories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [storyData, setStory] = useState<any[]>([]);
  const [editInfo, setEditInfo] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalImages, setTotalImages] = useState(0);
  const block = blockData.layout[0];
  const filteredStories = storyData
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
    if (openDrawer) {
      fetchPageStoryDetails();
    }
  }, [openDrawer]);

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
        status: "publish",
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
            priority: story.priority,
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

      if (response.status == 1) {
        message.success(response.message);
        setOpenDrawer(false);
        setOpenPageBlocks(false)
        setSelectedStories([]);
        fetchManageStory();
        // window.location.reload();
      }
    } catch (error) {
      console.error("Validation Error:", error);
      message.error("Please fill all required fields!");
    }
  };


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
                <h3 className="text-lg font-semibold ">Story List</h3>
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

                            <td className="p-3 text-left align-middle border-b border-gray-300">

                              <div className="flex items-center space-x-4">

                                <div className="w-[50px] h-[50px] flex-shrink-0 flex items-center justify-center bg-gray-200 rounded-md">
                                  {story.image ? (
                                    <img src={story.image} alt="Story" className="w-[50px] h-[50px] object-cover rounded-md" />
                                  ) : (
                                    <CiImageOn className="text-gray-500 text-2xl" />
                                  )}
                                </div>

                                <div className="flex flex-col space-y-1 flex-1">
                                  <div className="text-sm font-semibold text-gray-800">{story.titleLng}</div>
                                  <div className="text-sm font-semibold text-gray-600">{story.title}</div>
                                  <div className="text-sm text-gray-600">
                                    {story.categoryLng && <span className="font-medium">{story.categoryLng}</span>}
                                    {story.categoryLng && story.category && " | "}

                                    {story.category && <span className="font-medium">{story.category}</span>}
                                    {story.category && story.writerNames && " | "}

                                    {story.writerNames && <span className="font-medium">{story.writerNames}</span>}
                                    {story.writerNames && story.storyType && " | "}

                                    {story.storyType && <span className="font-medium">{story.storyType}</span>}
                                  </div>


                                  <div className="text-xs text-gray-400">
                                    Created On: {story.createdOn} | Published On: {story.publishedOn}
                                  </div>
                                </div>
                              </div>



                            </td>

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

          <Droppable droppableId="selectedStories">
            {(provided) => (
              <div
                className="flex-1 p-4 border rounded-lg shadow-md bg-white"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Selected Stories</h3>
                  <span className="text-gray-600 font-small ml-[40%]">
                    Only {block.contentCount} stories can be selected.
                  </span>
                </div>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-300">
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">S.No</th>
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
                              <td className="p-3 text-left align-middle border-b border-gray-300 font-semibold text-gray-700">
                                {index + 1}
                              </td>

                              <div className="py-3 flex items-center space-x-4">

                                <div className="w-[50px] h-[50px] flex-shrink-0 flex items-center justify-center bg-gray-200 rounded-md">
                                  {story.image ? (
                                    <img src={story.image} alt="Story" className="w-[50px] h-[50px] object-cover rounded-md" />
                                  ) : (
                                    <CiImageOn className="text-gray-500 text-2xl" />
                                  )}
                                </div>

                                {/* Content on the Right */}
                                <div className="flex flex-col space-y-1 flex-1">
                                  <div className="text-sm font-semibold text-gray-800">{story.titleLng}</div>
                                  <div className="text-sm font-semibold text-gray-600">{story.title}</div>

                                  <div className="text-sm text-gray-600">
                                    {story.categoryLng && <span className="font-medium">{story.categoryLng}</span>}
                                    {story.categoryLng && story.category && " | "}

                                    {story.category && <span className="font-medium">{story.category}</span>}
                                    {story.category && story.writerNames && " | "}

                                    {story.writerNames && <span className="font-medium">{story.writerNames}</span>}
                                    {story.writerNames && story.storyType && " | "}

                                    {story.storyType && <span className="font-medium">{story.storyType}</span>}
                                  </div>


                                  <div className="text-xs text-gray-400">
                                    Created On: {story.createdOn} | Published On: {story.publishedOn}
                                  </div>
                                </div>
                              </div>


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
                {/* 
                <div className="flex justify-end mt-2">

                  <button
                    type="button"
                    className={`btn ${selectedStories.length === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                    disabled={selectedStories.length === 0}
                    onClick={handleSave}
                  >
                    Save
                  </button>

                </div> */}

                <div className="flex justify-end mt-2">
                  {/* <button
                    type="button"
                    className={`InactiveBTN ${selectedStories.length !== block.contentCount ? "bg-gray-400 cursor-not-allowed" : "btn"}`}
                    disabled={selectedStories.length !== block.contentCount}
                    onClick={handleSave}
                  >
                    Save
                  </button> */}
                  <button
                    type="button"
                    className={`${selectedStories.length !== block.contentCount
                      ? "InactiveBTN  cursor-not-allowed"
                      : "btn"
                      }`}
                    disabled={selectedStories.length !== block.contentCount}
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







