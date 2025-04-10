
import { useState, FC, useEffect } from "react";
import { Input, Checkbox, message, Pagination, Drawer, Spin } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";
import { CiImageOn } from "react-icons/ci";
import { InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
// const VITE_BASE_API_URL = import.meta.env.VITE_BASE_API_URL;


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
  const [currentStoryPage, setCurrentStoryPage] = useState(1);
  const [pageStorySize, setPageStorySize] = useState(15);
  const [total, setTotal] = useState(0);
  const block = blockData;

  // Location
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

  const filteredStories = storyData
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingLeft, setLoadingLight] = useState<boolean>(false);
  const [loadingRight, setLoadingRight] = useState<boolean>(false);
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;
  console.log(loading)

  const [imageList, setImageList] = useState<string[]>([]);
  const [totalImages, setTotalImages] = useState(0);
  const [imgPerPage, setImgPerPage] = useState(51);
  const [currentPage, setCurrentPage] = useState(1);
  const recPerPage = 16;
  const [selectedStoryId, setSelectedStoryId] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imagequery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");

  const fetchPageStoryDetails = async () => {
    try {
      setLoadingLight(true); // Left table
      setLoadingRight(true); // Right table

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

  // const fetchActiveStory = async (searchKey = "") => {
  //   try {


  //     setLoading(true);
  //     setStory([])
  //     const token = localStorage.getItem("CMS_TOKEN");
  //     if (!token) {
  //       message.error("Authentication failed. Please log in again.");
  //       return;
  //     }
  //     const query = createQueryString({
  //       page: currentStoryPage,
  //       recPerPage: pageStorySize,
  //       searchKeyword: searchKey,
  //       status: "publish",
  //       blockId: blockData.blockId
  //     });
  //     const response = await featuredFetch<ApiResult<any>>({
  //       input: `/block/block-block-story?${query}`,
  //       init: {
  //         method: "GET",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${token}`,
  //           source: "web-admin",
  //         },
  //       },
  //     });

  //     console.log("response",response)

  //     if (response?.status === 1) {
  //       setStory(response.payload.data);

  //         setTotal(response.payload.paginationInfo.total);


  //       // setLoading(false);
  //     } else {
  //       message.error(response?.message);
  //     }
  //   } catch (error) {
  //     message.error("Error fetching stories");
  //   }finally {
  //     setLoading(false);
  //   }
  // };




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
        blockId: blockData.blockId
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `/block/block-block-story?${query}`,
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
          story: selectedStories.map((story: any) => ({
            storyId: story.ID,
            image: story.image,
            title: story.titleLng,
            redirect_url: `/${story.categorySlug}/${story.storySlug}-${story.ID}.html`,
            priority: story.priority,
          })),
        },
      ];


      const finalData = { locations: groupedStories };

      const isEditMode = Array.isArray(editInfo) && editInfo.length > 0;
      console.log("isEditMode", isEditMode)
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






  const handleSelectStory = (story: any, checked: boolean) => {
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

  const handleEditTitle = (id: number, value: string) => {
    setSelectedStories(prev =>
      prev.map(story =>
        story.ID === id ? { ...story, titleLng: value } : story
      )
    );
  };


  const handleUpdateStoryImage = (storyId: number, newImageUrl: string) => {
    setSelectedStories((prev) =>
      prev.map((story) =>
        story.ID === storyId ? { ...story, image: newImageUrl } : story
      )
    );
  };

  // upload feature 

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFiles = async (files: FileList) => {
    const selectedFile = files[0];


    const img = new Image();
    const objectUrl = URL.createObjectURL(selectedFile);
    img.src = objectUrl;

    img.onload = async () => {
      const width = img.width;
      const height = img.height;
      const aspectRatio = width / height;

      // ✅ Validate image dimensions and aspect ratio
      if (width < 534 || height < 300 || aspectRatio < 1.71 || aspectRatio > 1.79) {
        message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
        URL.revokeObjectURL(objectUrl); // ✅ Prevent memory leak
        return;
      }


      setImageUrl(objectUrl);

      // if (activeBrowse) {
      //     setBrowseUrl(objectUrl)

      // } else if (activeBlockQuote) {
      //     setBlockQuoteUrl(objectUrl)
      // }

      // else {
      //     setImageUrl(objectUrl); // ✅ Show temporary preview before upload
      // }
      setIsUploading(true);

      try {
        await uploadImage(selectedFile); // ✅ Upload image
        message.success("Image uploaded successfully!");
        fetchImages()
      } catch (error: any) {
        message.error(error.message || "Image upload failed.");
      } finally {
        setIsUploading(false); // ✅ Hide "Uploading..." message
        URL.revokeObjectURL(objectUrl); // ✅ Clean up memory
      }
    };

    img.onerror = () => {
      alert("Invalid image file.");
      URL.revokeObjectURL(objectUrl); // ✅ Cleanup
    };
  };

  const uploadImage = async (file: File) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const formData = new FormData();
      formData.append("file", file);


      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/image`, // API URL
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`, // ✅ No need for Content-Type with FormData
            source: "web-admin",
          },
          body: formData, // ✅ Pass FormData directly
        },
      });

      if (response && response.status === 1) {


        setImageUrl(response.payload.filePath);
        // if (activeBrowse) {
        //     setBrowseUrl(response.payload.filePath)
        // }

        // else if (activeBlockQuote) {
        //     setBlockQuoteUrl(response.payload.filePath)
        // }
        // else {
        //     setImageUrl(response.payload.filePath);
        //     form.setFieldValue("leadImage", response.payload.filePath)
        // }

      } else {
        throw new Error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      throw new Error(error.message || "Error while uploading.");
    }
  };


  const fetchImages = async () => {
    try {
      setLoading(true);

      const query = createQueryString({
      page:  currentPage,
        recPerPage: imgPerPage,
        // q: search,
        q: imageSearch,
        fileType: "image"

      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });


      if (response?.status === 1 && response?.payload?.data) {
        setImageList(response.payload.data); // ✅ Store full media object (not just title)
        setTotalImages(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message || "Failed to load images");
      }
    } catch (err) {
      message.error("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchImages();
    }

  }, [open, currentPage, imageSearch]);


  const handleImageSearch = () => {
    setImageSearch(imagequery);
    setCurrentPage(1)
  };
  const handleImageClear = () => {
    setImageQuery("");
    setImageSearch("");
  };
  return (
    <>
      {/* <Input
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
      /> */}


      <Input
        placeholder="Search story..."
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
                <h3 className="text-lg font-semibold ">Story List</h3>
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
                        <div className="text-gray-500 mt-2">Loading stories...</div>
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
                                  onChange={(e) => handleSelectStory(story, e.target.checked)}
                                />
                              </td>

                              <td className="p-3 text-left align-middle border-b border-gray-300">

                                <div className="flex items-center space-x-4">

                                  <div className="w-[60px] flex-shrink-0 flex items-center justify-center  rounded-md">
                                    {story.storyMapImagePage ? (
                                      <img src={story.storyMapImagePage} alt="Story" className="w-[60px] object-cover rounded-md" />
                                    ) : (
                                      <img src={story.image} alt="Story" className="w-[60px] object-cover rounded-md" />
                                    )}
                                  </div>

                                  <div className="flex flex-col space-y-1 flex-1">


                                    <div className="text-sm font-semibold text-gray-800">
                                      {story.titleLngMapPage
                                        ? story.titleLngMapPage
                                        : story.shortTitle
                                          ? story.shortTitle
                                          : story.titleLng}
                                    </div>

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
                  )}
                </table>
                {/* <div className="mt-5 flex justify-end">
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

                  
                </div> */}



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


                  {loadingRight ? (
                    <tr>
                      <td colSpan={2} className="p-4 text-center">
                        <Spin indicator={redLoaderIcon} />
                        <div className="text-gray-500 mt-2">Loading stories...</div>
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
                                  {/* Image Section */}
                                  <div className="w-[60px]  flex-shrink-0 flex flex-col items-center">
                                    {imageUrl || story.image ? (
                                      <img
                                        src={imageUrl || story.image}
                                        alt="Story"
                                        className="w-[70px]  object-cover rounded-md shadow-md"
                                      />
                                    ) : (
                                      <CiImageOn className="text-gray-400 text-3xl" />
                                    )}
                                    <p
                                      className="text-xs text-blue-500 mt-1 cursor-pointer hover:underline"
                                      onClick={() => {
                                        setSelectedStoryId(story.ID);
                                        setOpen(true);
                                      }}
                                    >
                                      Change
                                    </p>

                                  </div>
                                  <div className="flex flex-col flex-1 space-y-1">


                                    <input
                                      type="text"
                                      className="border p-2 w-full rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400"
                                      value={story.titleLng}
                                      onChange={(e) => handleEditTitle(story.ID, e.target.value)}
                                    />
                                    <div className="text-sm font-semibold text-gray-700">
                                      {story.title}
                                    </div>
                                    <div className="text-sm text-gray-600 leading-tight">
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
                  )}
                </table>

                <div className="flex justify-end mt-2">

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



      <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>

        <div
          className={`p-6 border-2 rounded-md  border-gray-300 bg-gray-50 hover:border-red-500  border-dashed transition duration-200`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center">
            <InboxOutlined className="text-4xl text-red-500" />
            <p className="text-lg font-medium text-gray-700">Click or drag file to this area to upload</p>
          </div>
          <div className="mt-4 flex justify-center">
            <label
              htmlFor="fileInput"
              className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
            >
              {isUploading ? <Spin indicator={whiteLoaderIcon} className="mr-2" /> : <PlusOutlined className="mr-2" />}
              {isUploading ? "Uploading..." : "Upload Image"}
            </label>
            <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>
        </div>
        <div className="mt-20">

          <Input
            placeholder="Search here"
            className="w-1/3  rounded-md"
            prefix={<SearchOutlined />}
            value={imagequery}
            onChange={(e) => setImageQuery(e.target.value.toLowerCase())}
            onPressEnter={handleImageSearch}
            onClear={handleImageClear}
            allowClear
          />

          <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px]  lg:auto-rows-[140px]">
            {imageList.length > 0 ? (
              imageList.map((image: any, index: number) => (
                <div
                  key={index}
                  className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer `}

                  onClick={() => {
                    // setImageUrl(image.filePath)
                    handleUpdateStoryImage(selectedStoryId, image.filePath);
                    setOpen(false);
                  }}
                >
                  <img
                    src={image.filePath}
                    alt={image.title || `Uploaded-${index}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))
            ) : (
              <p className="text-gray-500 col-span-3 text-center">No images found</p>
            )}
          </div>


          {totalImages > recPerPage && (
            <div className="mt-5 flex justify-center">
              <Pagination
                current={currentPage}
                pageSize={imgPerPage}
                total={totalImages}
                onChange={(page: number, size: number) => {
                  setCurrentPage(page)
                  setImgPerPage(size);
                }}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>



      </Drawer>
    </>
  );
};


export default Story;







