
import { useState, FC, useEffect } from "react";
import { Input, Table, Checkbox, message } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { createQueryString } from "../../../../utils/helpers";

interface StoryData {
  key: string;
  title: string;
}

interface PageStoryProps {
  blockData: any | null;
  setOpenDrawer: any
}

// const Story: FC<PageStoryProps> = ({ blockData, setOpenDrawer }) => {

//   console.log(blockData, setOpenDrawer)
//   const [selectedStories, setSelectedStories] = useState<StoryData[]>([]);
//   const [searchTerm, setSearchTerm] = useState<string>("");
//   const [storyData, setStory] = useState<any[]>([]);

//   console.log("story", storyData)


//   const filteredStories = storyData.filter((story) => {

//     console.log("story123", story)
//     story.title.toLowerCase().includes(searchTerm.toLowerCase())
//   }
//   );


//   const fetchActiveStory = async () => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       if (!token) {
//         message.error("Authentication failed. Please log in again.");
//         return;
//       }

//       const query = createQueryString({
//         // page,
//         // recPerPage: pageSize,
//         // searchKey: search,
//       });
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `/story/active-story-list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setStory(response.payload.data)


//         // setData(fetchedData);
//         // setTotalRecords(response.payload.paginationInfo.total); 

//       } else {
//         message.error(response?.message)

//       }

//     } catch (error: any) {
//       message.error(error)

//     }
//   }


//   useEffect(() => {
//     fetchActiveStory();
//   }, [])


//   const handleSelectStory = (story: StoryData, checked: boolean) => {
//     if (checked) {
//       if (!selectedStories.some((s) => s.key === story.key) && selectedStories.length < 10) {
//         setSelectedStories((prev) => [...prev, story]);
//       }
//     } else {
//       setSelectedStories((prev) => prev.filter((item) => item.key !== story.key));
//     }
//   };

//   // const handleDragEnd = (result: any) => {
//   //   if (!result.destination) return;

//   //   const { source, destination } = result;

//   //   if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
//   //     const reorderedList = Array.from(selectedStories);
//   //     const [movedItem] = reorderedList.splice(source.index, 1);
//   //     reorderedList.splice(destination.index, 0, movedItem);
//   //     setSelectedStories(reorderedList);
//   //   }

//   //   if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
//   //     const storyToAdd = filteredStories[source.index];
//   //     if (!selectedStories.some((s) => s.ID === storyToAdd.key) && selectedStories.length < 10) {
//   //       setSelectedStories((prev) => [...prev, storyToAdd]);
//   //     }
//   //   }

//   //   if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
//   //     setSelectedStories((prev) => prev.filter((s) => s.ID !== selectedStories[source.index].ID));
//   //   }
//   // };

//   const handleDragEnd = (result: any) => {
//     if (!result.destination) return;

//     const { source, destination } = result;

//     if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
//       const storyToAdd = storyData[source.index]; // Ensure we fetch from `storyData` not `filteredStories`
//       if (storyToAdd && !selectedStories.some((s) => s.ID === storyToAdd.ID) && selectedStories.length < 10) {
//         setSelectedStories((prev) => [...prev, storyToAdd]);
//       }
//     }

//     if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
//       const reorderedList = Array.from(selectedStories);
//       const [movedItem] = reorderedList.splice(source.index, 1);
//       if (movedItem) {
//         reorderedList.splice(destination.index, 0, movedItem);
//         setSelectedStories(reorderedList);
//       }
//     }

//     if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
//       setSelectedStories((prev) =>
//         prev.filter((s) => s.ID !== selectedStories[source.index]?.ID)
//       );
//     }
//   };


  

//   // Prevent text selection while dragging
//   const preventTextSelection = (e: React.MouseEvent) => {
//     e.preventDefault();
//   };


//   return (
//     <>
//       <p className="text-gray-600 font-medium mb-3">
//         You need to choose 10 stories for this block
//       </p>

//       <div className="mb-3">
//         <Input
//           placeholder="Search story..."
//           allowClear
//           type="search"
//           className="w-[49%]"
//           onChange={(e) => setSearchTerm(e.target.value)}
//         />
//       </div>

//       <DragDropContext onDragEnd={handleDragEnd}>
//         <div className="flex flex-col md:flex-row gap-6">
//           <Droppable droppableId="storyList" isDropDisabled={false}>
//             {(provided) => (
//               <div
//                 className="flex-1 p-4 border rounded-lg shadow-md bg-white"
//                 ref={provided.innerRef}
//                 {...provided.droppableProps}
//                 onMouseDown={preventTextSelection}
//               >
//                 <h3 className="text-lg font-semibold mb-2">Story List</h3>
//                 <Table
//                   columns={[
//                     {
//                       title: "Select",
//                       key: "select",
//                       render: (_: any, record: any) => (
//                         <Checkbox
//                           checked={selectedStories.some((s) => s.ID === record.ID)}
//                           onChange={(e) => handleSelectStory(record, e.target.checked)}
//                         />
//                       ),
//                     },
//                     {
//                       title: "Title",
//                       dataIndex: "title",
//                       key: "title",
//                       render: (text, record, index) => (
//                         <Draggable key={record.ID.toString()} draggableId={record.ID.toString()} index={index}>
//                           {(provided, snapshot) => (
//                             <div
//                               ref={provided.innerRef}
//                               {...provided.draggableProps}
//                               {...provided.dragHandleProps}
//                               className={`cursor-grab p-2 ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : ""
//                                 }`}
//                             >
//                               {text}
//                             </div>
//                           )}
//                         </Draggable>
//                       ),
//                     },
//                   ]}
//                   dataSource={storyData.map((item) => ({ ...item, key: item.ID.toString() }))} // Ensure key is set
//                   pagination={{ pageSize: 8 }}
//                   size="small"
//                 />


//                 {provided.placeholder}
//               </div>
//             )}
//           </Droppable>

//           <Droppable droppableId="selectedStories">
//             {(provided) => (
//               <div
//                 className="flex-1 p-4 border rounded-lg shadow-md bg-white"
//                 ref={provided.innerRef}
//                 {...provided.droppableProps}
//                 onMouseDown={preventTextSelection}
//               >
//                 <h3 className="text-lg font-semibold mb-2">Selected Stories</h3>
//                 <table className="w-full border-collapse">

//                   <thead>
//                     <tr className="bg-gray-300">

//                       <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Title</th>
//                       <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {selectedStories.map((story, index) => (
//                       <Draggable key={story.ID} draggableId={story.ID} index={index}>
//                         {(provided, snapshot) => (
//                           <tr
//                             ref={provided.innerRef}
//                             {...provided.draggableProps}
//                             {...provided.dragHandleProps}
//                             className={`cursor-grab transition-all duration-200 ease-in-out ${snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : "bg-white   border-b  border-gray-300"
//                               }`}
//                           >
//                             <td className="p-2 pt-3 pb-3">{story.title}</td>
//                             <td className="p-2">
//                               <AiOutlineDelete
//                                 className="cursor-pointer"
//                                 size={20}
//                                 color="red"
//                                 onClick={() => handleSelectStory(story, false)}
//                               />
//                             </td>
//                           </tr>
//                         )}
//                       </Draggable>
//                     ))}
//                     {provided.placeholder}
//                   </tbody>
//                 </table>

//                 <div className="mt-4 flex justify-end">

//                   <button
//                     type="button"
//                     className={`btn ${selectedStories.length === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
//                     disabled={selectedStories.length === 0}
//                   >
//                     Save
//                   </button>

//                 </div>
//               </div>
//             )}
//           </Droppable>
//         </div>
//       </DragDropContext>
//     </>
//   );
// };


const Story: FC<PageStoryProps> = ({ blockData, setOpenDrawer }) => {
  const [selectedStories, setSelectedStories] = useState<StoryData[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [storyData, setStory] = useState<StoryData[]>([]);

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

  const handleSelectStory = (story: StoryData, checked: boolean) => {
    if (checked) {
      if (!selectedStories.some((s) => s.ID === story.ID) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, story]);
      }
    } else {
      setSelectedStories((prev) => prev.filter((item) => item.ID !== story.ID));
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const { source, destination } = result;

    // Moving from Story List to Selected Stories
    if (source.droppableId === "storyList" && destination.droppableId === "selectedStories") {
      const storyToAdd = filteredStories[source.index];
      if (storyToAdd && !selectedStories.some((s) => s.ID === storyToAdd.ID) && selectedStories.length < 10) {
        setSelectedStories((prev) => [...prev, storyToAdd]);
      }
    }

    // Reordering within Selected Stories
    if (source.droppableId === "selectedStories" && destination.droppableId === "selectedStories") {
      const reorderedList = Array.from(selectedStories);
      const [movedItem] = reorderedList.splice(source.index, 1);
      reorderedList.splice(destination.index, 0, movedItem);
      setSelectedStories(reorderedList);
    }

    // Moving from Selected Stories back to Story List
    if (source.droppableId === "selectedStories" && destination.droppableId === "storyList") {
      setSelectedStories((prev) => prev.filter((s) => s.ID !== selectedStories[source.index].ID));
    }
  };

  return (
    <>
      <p className="text-gray-600 font-medium mb-3">
        You need to choose 10 stories for this block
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
                {filteredStories.map((story, index) => (
                  <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}>
                    {(provided, snapshot) => (
                      <tr
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`cursor-grab p-2 ${
                          snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : ""
                        }`}
                      >
                        <td className="p-2">
                        <Checkbox
                          checked={selectedStories.some((s) => s.ID === story.ID)}
                          onChange={(e) => handleSelectStory(story, e.target.checked)}
                        />
                        </td>
                        {/* {story.title} */}
                        <td className="p-2 pt-3 pb-3">{story.title}</td>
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
                {/* <div className="bg-gray-600">title</div> */}
                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-gray-300">
                       <th className="text-left text-[14px] font-semibold p-2 rounded-tl-md">Title</th>
                       <th className="text-left text-[14px] font-semibold p-2 rounded-tr-md">Action</th>
                     </tr>
                   </thead>
                   <tbody>
                {selectedStories.map((story, index) => (
                    <>
                  <Draggable key={story.ID} draggableId={story.ID.toString()} index={index}>
                    {(provided, snapshot) => (
                      
                      
                      <tr
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`cursor-grab p-2 ${
                          snapshot.isDragging ? "bg-blue-100 scale-105 shadow-md" : "bg-white"
                        }`}
                      >


                        {/* {story.title}
                        <AiOutlineDelete
                          className="cursor-pointer ml-2"
                          size={20}
                          color="red"
                          onClick={() => handleSelectStory(story, false)}
                        /> */}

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
                      // </div>
                    )}
                  </Draggable>
                    </>
                ))}
                {provided.placeholder}
                </tbody>
                 </table>
              </div>
            )}
          </Droppable>

        </div>
      </DragDropContext>
    </>
  );
};


export default Story;







