
import { useState, FC, useEffect } from "react";
import { Input, Checkbox, message, Pagination,  Spin } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";
import { LoadingOutlined } from "@ant-design/icons";
// const VITE_BASE_API_URL = import.meta.env.VITE_BASE_API_URL;


interface PageStoryProps {
  blockData: any | null;
  setOpenDrawer: any;
  openDrawer: any;

  pageId: any
  fetchManageStory: any
  setOpenPageBlocks: any
}

const Ads: FC<PageStoryProps> = ({ blockData, setOpenDrawer, pageId, openDrawer, setOpenPageBlocks, fetchManageStory, }) => {
  console.log(setOpenPageBlocks,pageId)
  const [selectedStories, setSelectedStories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [storyData, setStory] = useState<any[]>([]);
  const [editInfo, setEditInfo] = useState<any[]>([]);
  const [currentStoryPage, setCurrentStoryPage] = useState(1);
  const [pageStorySize, setPageStorySize] = useState(15);
  const [total, setTotal] = useState(0);
  const block = blockData;

  // Location
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

  const filteredStories = storyData
  const [loadingLeft, setLoadingLight] = useState<boolean>(false);
  const [loadingRight, setLoadingRight] = useState<boolean>(false);


  const fetchPageStoryDetails = async () => {
    try {
      setLoadingLight(true); // Left table
      setLoadingRight(true); // Right table
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `/advertisement/details/ads-map?locationId=${block.locationId}`,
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
    } finally {
      setLoadingLight(false);
      setLoadingRight(false);
    }
  };

  useEffect(() => {
    if (!openDrawer) {
      setSelectedStories([]);
      setSearchTerm("")
    }
    if (openDrawer) {
      fetchPageStoryDetails();
    }
  }, [openDrawer]);

  const fetchActiveStory = async (searchKey = searchTerm, page = currentStoryPage) => {
    try {
      setLoadingLight(true);
      setStory([]);
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      const query = createQueryString({
        page: page, // Use the passed page parameter
        recPerPage: pageStorySize,
        searchKeyword: searchKey,
        status: "publish",
        locationId: block.locationId
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `/advertisement/liet/ads-map?${query}`,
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
        setTotal(response.payload.paginationInfo.total);
      } else {
        message.error(response?.message);
      }
    } catch (error) {
      message.error("Error fetching stories");
    } finally {
      setLoadingLight(false);
    }
  };

  useEffect(() => {
    if (openDrawer) {
      fetchActiveStory();
    }
  }, [currentStoryPage, pageStorySize, openDrawer]);

  const handleSearch = () => {
    setCurrentStoryPage(1);
    fetchActiveStory(searchTerm, 1);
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
          ads: selectedStories.map((ad: any) => ({
            adsId: ad.ID,
            image: ad.image || "",
            title: ad.name,
            redirect_url: `http://satyahindi.com`,
            priority: ad.priority,
          })),
        },
      ];
      const finalData = { locations: groupedStories };

      const isEditMode = Array.isArray(editInfo) && editInfo.length > 0;
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: isEditMode ? `/advertisement/update/ads-map` : `/advertisement/create/ads-map`,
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
        fetchManageStory();
      }
    } catch (error) {
      console.error("Validation Error:", error);
      message.error("Please fill all required fields!");
    }
  };


  const handleSelectAds = (story: any, checked: boolean) => {
    if (checked) {
      if (selectedStories.length >= block.contentCount) {
        message.error(`You can select only ${block.contentCount} stories.`);
        return;
      }
      if (!selectedStories.some((s) => s.ID === story.ID)) {
        setSelectedStories((prev) => [
          ...prev,
          { ...story, priority: prev.length + 1 },
        ]);
      }
    } else {
      setSelectedStories((prev) => {
        const filteredStories = prev.filter((item) => item.ID !== story.ID);
        return filteredStories.map((s, index) => ({ ...s, priority: index + 1 }));
      });
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const { source, destination } = result;

    // Moving from story list to selected stories
    if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
      if (selectedStories.length >= block.contentCount) {
        message.error(`You can select only ${block.contentCount} stories.`);
        return;
      }

      const storyToAdd = filteredStories[source.index];
      if (storyToAdd && !selectedStories.some((s) => s.ID === storyToAdd.ID)) {
        setSelectedStories((prev) => [
          ...prev,
          { ...storyToAdd, priority: prev.length + 1 },
        ]);
      }
    }

    // Reordering within selected stories
    if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
      const reorderedList = Array.from(selectedStories);
      const [movedItem] = reorderedList.splice(source.index, 1);
      reorderedList.splice(destination.index, 0, movedItem);
      setSelectedStories(reorderedList.map((s, index) => ({ ...s, priority: index + 1 })));
    }

    // Moving from selected stories back to story list
    if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
      setSelectedStories((prev) => {
        const filteredStories = prev.filter((s) => s.ID !== selectedStories[source.index].ID);
        return filteredStories.map((s, index) => ({ ...s, priority: index + 1 }));
      });
    }
  };







  return (
    <>

      <Input
        placeholder="Search Key..."
        allowClear
        type="search"
        className="w-[49%] mb-3"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleSearch();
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
                <h3 className="text-lg font-semibold ">Advertisement List</h3>
                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-gray-300">
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Select</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Title</th>
                    </tr>
                  </thead>

                  {loadingLeft ? (
                    <tr>
                      <td colSpan={2} className="p-4 text-center">
                        <Spin indicator={redLoaderIcon} />
                        <div className="text-gray-500 mt-2">Loading ads...</div>
                      </td>
                    </tr>
                  ) : (
                    <tbody>
                      {filteredStories.map((story: any, index) => (
                        // <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}>
                        <Draggable key={`story-${story.ID}`} draggableId={`story-${story.ID}`} index={index}>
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
                                  onChange={(e) => handleSelectAds(story, e.target.checked)}
                                />
                              </td>

                              <td className="p-3 text-left align-middle border-b border-gray-300">

                                <div className="flex items-center space-x-4">


                                  <div className="flex flex-col space-y-1 flex-1">


                                    <div className="text-sm font-semibold text-gray-800">
                                      {story.name}
                                    </div>

                                    <div className="text-sm font-semibold text-gray-600">Code : {story.code} | Dimensions : {story.adWidth}x{story.adHeight}</div>

                                    <div className="text-xs text-gray-400">
                                      Created On: {story.createdOn}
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
                  )}
                </table>
                <div className="mt-5 flex justify-end">
                  <Pagination
                    current={currentStoryPage}
                    pageSize={pageStorySize}
                    total={total}
                    onChange={(page: number, size: number) => {
                      setCurrentStoryPage(page);
                      setPageStorySize(size);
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
                  <h3 className="text-lg font-semibold">Selected Advertisement</h3>
                </div>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-300">
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">S.No</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Title</th>
                      <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Action</th>
                    </tr>
                  </thead>
                  {loadingRight ? (
                    <tr>
                      <td colSpan={2} className="p-4 text-center">
                        <Spin indicator={redLoaderIcon} />
                        <div className="text-gray-500 mt-2">Loading Advertisement...</div>
                      </td>
                    </tr>
                  ) : (
                    <tbody>
                      {selectedStories.map((story: any, index) => (
                        <>
                          {/* <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}> */}
                          <Draggable key={`selected-${story.ID}`} draggableId={`selected-${story.ID}`} index={index}>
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

                                <div className="py-3 flex items-center space-x-4 border-b pb-3">

                                  <div className="flex flex-col flex-1 space-y-1">
                                    <div className="flex flex-col space-y-1 flex-1">
                                      <div className="text-sm font-semibold text-gray-800">
                                        {story.name}
                                      </div>

                                      <div className="text-sm font-semibold text-gray-600">Code : {story.code} | Dimensions : {story.adWidth}x{story.adHeight}</div>

                                      <div className="text-xs text-gray-400">
                                        Created On: {story.createdOn}
                                      </div>
                                    </div>

                                  </div>
                                </div>

                                <td className="p-2">
                                  <AiOutlineDelete
                                    className="cursor-pointer"
                                    size={20}
                                    color="red"
                                    onClick={() => handleSelectAds(story, false)}
                                  />
                                </td>
                              </tr>

                            )}
                          </Draggable>
                        </>
                      ))}
                      {provided.placeholder}
                    </tbody>
                  )}
                </table>

                <div className="flex justify-end mt-2">

                  <button
                    type="button"
                    className={`${selectedStories.length === 0
                      ? "InactiveBTN  cursor-not-allowed"
                      : "btn"
                      }`}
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


export default Ads;







