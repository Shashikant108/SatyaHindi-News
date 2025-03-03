import React, { useState, useEffect } from "react";
import { Form, Input, Select, Button, Space, message } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { MdOutlineDragIndicator } from "react-icons/md";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

const { Option } = Select;

interface MenuItem {
  id: string;
  type: string;
  value: string;
  selectedValue: string;
  target: string;
}

interface AddRoleProps {
  fetchMenu: any
  setIsDrawerOpen: any;
  record: any;
}

const MenuItemComponent: React.FC<AddRoleProps> = ({ record, setIsDrawerOpen, fetchMenu}) => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  console.log(submitting)
  
  useEffect(()=>{
    fetchDetails()
  },[record, form])

  const fetchDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/menu/${record?.ID}/details`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
  
      if (response && response.status === 1 && response.payload) {
        const data = response.payload;
  
        form.setFieldsValue({
          url: data.textLng || "",
          metaTitle: data.text || "",
        });
  
        if (data.items && Array.isArray(data.items)) {
          const formattedItems = data.items.map((item: any) => ({
            id: item.ID?.toString() || "",
            type: item.type === "categories" ? "Category" : "Page",
            value: item.text || "",
            selectedValue: item.textLng || "",
            target: item.isTragetBlank === 1 ? "New Window" : "Same Window",
          }));
          setItems(formattedItems);
        }
      } else {
        console.error("Failed to fetch menu details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching menu details:", error);
    }
  };
  
  // Main change: Updated to add below specific item instead of at the end
  const handleAdd = (index?: number) => {
    const newItem = { 
      id: Date.now().toString(), 
      type: "Page", 
      value: "", 
      selectedValue: "", 
      target: "Same Window" 
    };
    
    // If index is provided, insert after that index
    if (index !== undefined) {
      const newItems = [...items];
      newItems.splice(index + 1, 0, newItem);
      setItems(newItems);
    } else {
      // Otherwise add to the end (for the "Add New Item" button at the bottom)
      setItems([...items, newItem]);
    }
  };

  const handleMenuItemDelete = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const newItems = [...items];
    const [movedItem] = newItems.splice(result.source.index, 1);
    newItems.splice(result.destination.index, 0, movedItem);
    setItems(newItems);
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      // const formValues = await form.validateFields();

      const formattedItems = items.map((item, index) => ({
        ID: 0,
        menuType: item.type.toLowerCase(),
        menuTypeId: item.type === "Category" ? 6 : null,
        menuText: item.value,
        menuTextLng: item.selectedValue,
        menuPath: item.type === "Link" ? item.selectedValue : null,
        isTragetBlank: item.target === "New Window" ? 1 : 0,
        priority: index + 1,
      }));

      const payload = {
        data: {
          parentMenuId: record?.ID || 100194, // Use record ID if available
        },
        items: formattedItems,
      };

      const response = await featuredFetch({
        input: "menu/update/submenu",
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response) {
        message.success("Menu updated successfully!");
        setIsDrawerOpen(false)
        fetchMenu()
      } else {
        message.error("Failed to update menu.");
      }
    } catch (error) {
      console.error("Form submission failed:", error);
      message.error("Failed to save menu. Please check your input and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Form form={form} layout="vertical">
        <div className="grid grid-cols-2 gap-4">
          <Form.Item label="Menu Name (In Hindi)" name="url">
            <Input placeholder="Enter Name"  disabled/>
          </Form.Item>

          <Form.Item label="Menu Name (In English)" name="metaTitle">
            <Input placeholder="Enter Name" disabled />
          </Form.Item>
        </div>

        <p className="text-gray-600 font-semibold text-sm mb-5">
          You can add items to a menu by choosing a category or page.
        </p>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="droppable">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {items.map((item, index) => (
                  <Draggable key={item.id} draggableId={item.id} index={index}>
                    {(provided) => (
                      <Space ref={provided.innerRef} {...provided.draggableProps} className="flex mb-4 items-center">
                        <span {...provided.dragHandleProps} className="cursor-grab text-gray-500">
                          <MdOutlineDragIndicator size={20} />
                        </span>
                        <Select
                          value={item.type}
                          placeholder="Link to"
                          className="w-40"
                          onChange={(value) => {
                            const newItems = [...items];
                            newItems[index].type = value;
                            newItems[index].value = "";
                            setItems(newItems);
                          }}
                        >
                          <Option value="Category">Category</Option>
                          <Option value="Page">Page</Option>
                          <Option value="Link">Link</Option>
                        </Select>

                        {item.type === "Link" ? (
                          <>
                            <Input
                              placeholder="Title"
                              className="w-40"
                              value={item.value}
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[index].value = e.target.value;
                                setItems(newItems);
                              }}
                            />
                            <Input
                              placeholder="URL"
                              className="w-40"
                              value={item.selectedValue}
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[index].selectedValue = e.target.value;
                                setItems(newItems);
                              }}
                            />
                          </>
                        ) : (
                          <>
                            <Select
                              placeholder="Choose one"
                              className="w-40"
                              value={item.value}
                              onChange={(value) => {
                                const newItems = [...items];
                                newItems[index].value = value;
                                newItems[index].selectedValue = value;
                                setItems(newItems);
                              }}
                            >
                              <Option value="Page1">Page 1</Option>
                              <Option value="Page2">Page 2</Option>
                            </Select>
                            <Input
                              className="w-40"
                              value={item.selectedValue}
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[index].selectedValue = e.target.value;
                                setItems(newItems);
                              }}
                              placeholder="Enter manually"
                            />
                          </>
                        )}

                        <Select value={item.target} className="w-40" onChange={(value) => {
                          const newItems = [...items];
                          newItems[index].target = value;
                          setItems(newItems);
                        }}>
                          <Option value="Same Window">Same Window</Option>
                          <Option value="New Window">New Window</Option>
                        </Select>

                        <div className="flex gap-3 ml-5">
                          {/* Changed: Pass the current index to handleAdd */}
                          <Button danger icon={<PlusOutlined />} onClick={() => handleAdd(index)} />
                          <Button danger icon={<DeleteOutlined />} onClick={() => handleMenuItemDelete(item.id)} />
                        </div>
                      </Space>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {items.length === 0 && (
          <Button type="dashed" onClick={() => handleAdd()} icon={<PlusOutlined />} block>
            Add New Item
          </Button>
        )}

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={handleSubmit} className="btn">
            Submit
          </button>
        </div>
      </Form>
    </div>
  );
};

export default MenuItemComponent;

// import React, { useState, useEffect } from "react";
// import { Form, Input, Select, Button, Space, message } from "antd";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
// import { MdOutlineDragIndicator } from "react-icons/md";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";

// const { Option } = Select;

// interface MenuItem {
//   id: string;
//   type: string;
//   value: string;
//   selectedValue: string;
//   target: string;
// }

// interface AddRoleProps {
//   fetchMenu: any
//   setIsDrawerOpen: any;
//   record: any;
// }

// const MenuItemComponent: React.FC<AddRoleProps> = ({ record, setIsDrawerOpen,fetchMenu}) => {
//   const [form] = Form.useForm();
//   const [items, setItems] = useState<MenuItem[]>([]);
//   const [submitting, setSubmitting] = useState<boolean>(false);
// console.log(submitting)
//   useEffect(()=>{
//     fetchDetails()
//   },[record, form])

//   const fetchDetails = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: `/menu/${record?.ID}/details`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
  
//       if (response && response.status === 1 && response.payload) {
//         const data = response.payload;
  
//         form.setFieldsValue({
//           url: data.textLng || "",
//           metaTitle: data.text || "",
//         });
  
//         if (data.items && Array.isArray(data.items)) {
//           const formattedItems = data.items.map((item: any) => ({
//             id: item.ID?.toString() || "",
//             type: item.type === "categories" ? "Category" : "Page",
//             value: item.text || "",
//             selectedValue: item.textLng || "",
//             target: item.isTragetBlank === 1 ? "New Window" : "Same Window",
//           }));
//           setItems(formattedItems);
//         }
//       } else {
//         console.error("Failed to fetch menu details or invalid status");
//       }
//     } catch (error) {
//       console.error("Error fetching menu details:", error);
//     }
//   };
  

//   const handleAdd = () => {
//     setItems([
//       ...items,
//       { id: Date.now().toString(), type: "Page", value: "", selectedValue: "", target: "Same Window" },
//     ]);
//   };

//   const handleMenuItemDelete = (id: string) => {
//     setItems(items.filter((item) => item.id !== id));
//   };

//   const handleDragEnd = (result: any) => {
//     if (!result.destination) return;
//     const newItems = [...items];
//     const [movedItem] = newItems.splice(result.source.index, 1);
//     newItems.splice(result.destination.index, 0, movedItem);
//     setItems(newItems);
//   };

//   const handleSubmit = async () => {
//     try {
//       setSubmitting(true);
//       // const formValues = await form.validateFields();

//       const formattedItems = items.map((item, index) => ({
//         ID: 0,
//         menuType: item.type.toLowerCase(),
//         menuTypeId: item.type === "Category" ? 6 : null,
//         menuText: item.value,
//         menuTextLng: item.selectedValue,
//         menuPath: item.type === "Link" ? item.selectedValue : null,
//         isTragetBlank: item.target === "New Window" ? 1 : 0,
//         priority: index + 1,
//       }));

//       const payload = {
//         data: {
//           parentMenuId: record?.ID || 100194, // Use record ID if available
//         },
//         items: formattedItems,
//       };

//       const response = await featuredFetch({
//         input: "menu/update/submenu",
//         init: {
//           method: "POST",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//           body: JSON.stringify(payload),
//         },
//       });

//       if (response) {
//         message.success("Menu updated successfully!");
//         setIsDrawerOpen(false)
//         fetchMenu()
//       } else {
//         message.error("Failed to update menu.");
//       }
//     } catch (error) {
//       console.error("Form submission failed:", error);
//       message.error("Failed to save menu. Please check your input and try again.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div>
//       <Form form={form} layout="vertical">
//         <div className="grid grid-cols-2 gap-4">
//           <Form.Item label="Menu Name (In Hindi)" name="url">
//             <Input placeholder="Enter Name"  disabled/>
//           </Form.Item>

//           <Form.Item label="Menu Name (In English)" name="metaTitle">
//             <Input placeholder="Enter Name" disabled />
//           </Form.Item>
//         </div>

//         <p className="text-gray-600 font-semibold text-sm mb-5">
//           You can add items to a menu by choosing a category or page.
//         </p>

//         <DragDropContext onDragEnd={handleDragEnd}>
//           <Droppable droppableId="droppable">
//             {(provided) => (
//               <div {...provided.droppableProps} ref={provided.innerRef}>
//                 {items.map((item, index) => (
//                   <Draggable key={item.id} draggableId={item.id} index={index}>
//                     {(provided) => (
//                       <Space ref={provided.innerRef} {...provided.draggableProps} className="flex mb-4 items-center">
//                         <span {...provided.dragHandleProps} className="cursor-grab text-gray-500">
//                           <MdOutlineDragIndicator size={20} />
//                         </span>
//                         <Select
//                           value={item.type}
//                           placeholder="Link to"
//                           className="w-40"
//                           onChange={(value) => {
//                             const newItems = [...items];
//                             newItems[index].type = value;
//                             newItems[index].value = "";
//                             setItems(newItems);
//                           }}
//                         >
//                           <Option value="Category">Category</Option>
//                           <Option value="Page">Page</Option>
//                           <Option value="Link">Link</Option>
//                         </Select>

//                         {item.type === "Link" ? (
//                           <>
//                             <Input
//                               placeholder="Title"
//                               className="w-40"
//                               value={item.value}
//                               onChange={(e) => {
//                                 const newItems = [...items];
//                                 newItems[index].value = e.target.value;
//                                 setItems(newItems);
//                               }}
//                             />
//                             <Input
//                               placeholder="URL"
//                               className="w-40"
//                               value={item.selectedValue}
//                               onChange={(e) => {
//                                 const newItems = [...items];
//                                 newItems[index].selectedValue = e.target.value;
//                                 setItems(newItems);
//                               }}
//                             />
//                           </>
//                         ) : (
//                           <>
//                             <Select
//                               placeholder="Choose one"
//                               className="w-40"
//                               value={item.value}
//                               onChange={(value) => {
//                                 const newItems = [...items];
//                                 newItems[index].value = value;
//                                 newItems[index].selectedValue = value;
//                                 setItems(newItems);
//                               }}
//                             >
//                               <Option value="Page1">Page 1</Option>
//                               <Option value="Page2">Page 2</Option>
//                             </Select>
//                             <Input
//                               className="w-40"
//                               value={item.selectedValue}
//                               onChange={(e) => {
//                                 const newItems = [...items];
//                                 newItems[index].selectedValue = e.target.value;
//                                 setItems(newItems);
//                               }}
//                               placeholder="Enter manually"
//                             />
//                           </>
//                         )}

//                         <Select value={item.target} className="w-40" onChange={(value) => {
//                           const newItems = [...items];
//                           newItems[index].target = value;
//                           setItems(newItems);
//                         }}>
//                           <Option value="Same Window">Same Window</Option>
//                           <Option value="New Window">New Window</Option>
//                         </Select>

//                         <div className="flex gap-3 ml-5">
//                           <Button danger icon={<PlusOutlined />} onClick={handleAdd} />
//                           <Button danger icon={<DeleteOutlined />} onClick={() => handleMenuItemDelete(item.id)} />
//                         </div>
//                       </Space>
//                     )}
//                   </Draggable>
//                 ))}
//                 {provided.placeholder}
//               </div>
//             )}
//           </Droppable>
//         </DragDropContext>

//         {items.length === 0 && (
//           <Button type="dashed" onClick={handleAdd} icon={<PlusOutlined />} block>
//             Add New Item
//           </Button>
//         )}

//         <div className="mt-6 flex justify-end">
//           <button type="button" onClick={handleSubmit} className="btn">
//             Submit
//           </button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default MenuItemComponent;



// import React, { useState } from "react";
// import { Form, Input, Select, Button, Space, message } from "antd";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
// import { MdOutlineDragIndicator } from "react-icons/md";

// const { Option } = Select;

// interface MenuItem {
//   id: string;
//   type: string;
//   value: string;
//   selectedValue: string;
//   target: string;
// }

// const MenuItemComponent: React.FC = () => {
//   const [form] = Form.useForm();
//   const [items, setItems] = useState<MenuItem[]>([]);
//   const [submitting, setSubmitting] = useState<boolean>(false);

//   const handleAdd = () => {
//     setItems([
//       ...items,
//       { id: Date.now().toString(), type: "Page", value: "", selectedValue: "", target: "Same Window" },
//     ]);
//   };

//   const handleMenuItemDelete = (id: any) => {
//     const updatedItems = items.filter((item) => item.id !== id);
//     setItems(updatedItems.length > 0 ? updatedItems : []);
//   };

//   const handleDragEnd = (result: any) => {
//     if (!result.destination) return;
//     const newItems = [...items];
//     const [movedItem] = newItems.splice(result.source.index, 1);
//     newItems.splice(result.destination.index, 0, movedItem);
//     setItems(newItems);
//   };

//   const handleSubmit = async () => {
//     try {
//       setSubmitting(true);
      
//       // Validate the form fields
//       const formValues = await form.validateFields();
      
//       // Prepare the data for submission
//       const submissionData = {
//         ...formValues,
//         menuItems: items
//       };
      
//       // Log the data that would be submitted
//       console.log('Submitting menu data:', submissionData);
      
//       // Here you would add your API call to submit the data
//       // Example: await api.saveMenu(submissionData);
      
//       message.success('Menu saved successfully!');
//     } catch (error) {
//       console.error('Form submission failed:', error);
//       message.error('Failed to save menu. Please check your input and try again.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
    // <div>
    //   <Form form={form} layout="vertical" initialValues={{ standout: "No" }}>
    //     <div className="grid grid-cols-2 gap-4">
    //       <Form.Item label="Menu Name (In Hindi)" name="url">
    //         <Input placeholder="Enter Name" disabled />
    //       </Form.Item>

    //       <Form.Item label="Menu Name (In English)" name="metaTitle">
    //         <Input placeholder="Enter Name" disabled />
    //       </Form.Item>
    //     </div>

    //     <p className="text-gray-600 font-semibold text-sm mb-5">
    //       You can add items to a menu by choosing a category or page.
    //     </p>

    //     <DragDropContext onDragEnd={handleDragEnd}>
    //       <Droppable droppableId="droppable">
    //         {(provided) => (
    //           <div {...provided.droppableProps} ref={provided.innerRef}>
    //             {items.map((item, index) => (
    //               <Draggable key={item.id} draggableId={item.id} index={index}>
    //                 {(provided) => (
    //                   <Space ref={provided.innerRef} {...provided.draggableProps} className="flex mb-4 items-center">
    //                     <span {...provided.dragHandleProps} className="cursor-grab text-gray-500">
    //                       <MdOutlineDragIndicator size={20} />
    //                     </span>
    //                     <Select
    //                       value={item.type}
    //                       placeholder="Link to"
    //                       className="w-40"
    //                       onChange={(value) => {
    //                         const newItems = [...items];
    //                         newItems[index].type = value;
    //                         newItems[index].value = "";
    //                         setItems(newItems);
    //                       }}
    //                     >
    //                       <Option value="Category">Category</Option>
    //                       <Option value="Page">Page</Option>
    //                       <Option value="Link">Link</Option>
    //                     </Select>

    //                     {item.type === "Link" ? (
    //                       <>
    //                         <Input
    //                           placeholder="Title"
    //                           className="w-40"
    //                           onChange={(e) => {
    //                             const newItems = [...items];
    //                             newItems[index].value = e.target.value;
    //                             setItems(newItems);
    //                           }}
    //                         />
    //                         <Input
    //                           placeholder="URL"
    //                           className="w-40"
    //                           onChange={(e) => {
    //                             const newItems = [...items];
    //                             newItems[index].selectedValue = e.target.value;
    //                             setItems(newItems);
    //                           }}
    //                         />
    //                       </>
    //                     ) : (
    //                       <>
    //                         <Select
    //                           placeholder="Choose one"
    //                           className="w-40"
    //                           value={item.value}
    //                           onChange={(value) => {
    //                             const newItems = [...items];
    //                             newItems[index].value = value;
    //                             newItems[index].selectedValue = value;
    //                             setItems(newItems);
    //                           }}
    //                         >
    //                           <Option value="Page1">Page 1</Option>
    //                           <Option value="Page2">Page 2</Option>
    //                         </Select>
    //                         <Input
    //                           className="w-40"
    //                           value={item.selectedValue}
    //                           onChange={(e) => {
    //                             const newItems = [...items];
    //                             newItems[index].selectedValue = e.target.value;
    //                             setItems(newItems);
    //                           }}
    //                           placeholder="Enter manually"
    //                         />
    //                       </>
    //                     )}

    //                     <Select value={item.target} className="w-40" onChange={(value) => {
    //                       const newItems = [...items];
    //                       newItems[index].target = value;
    //                       setItems(newItems);
    //                     }}>
    //                       <Option value="Same Window">Same Window</Option>
    //                       <Option value="New Window">New Window</Option>
    //                     </Select>

    //                     <div className="flex gap-3 ml-5">
    //                       <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} />
    //                       <Button danger icon={<DeleteOutlined />} onClick={() => handleMenuItemDelete(item.id)} />
    //                     </div>
    //                   </Space>
    //                 )}
    //               </Draggable>
    //             ))}
    //             {provided.placeholder}
    //           </div>
    //         )}
    //       </Droppable>
    //     </DragDropContext>

    //     {items.length === 0 && (
    //       <Button type="dashed" onClick={handleAdd} icon={<PlusOutlined />} block>
    //         Add New Item
    //       </Button>
    //     )}

    //     <div className="mt-6 flex justify-end">
    //       <button 
    //         type="button" 
    //         // size="large" 
    //         onClick={handleSubmit}
    //         className="btn"
    //         // loading={submitting}
    //       >
    //         Submit
    //       </button>
    //     </div>
    //   </Form>
    // </div>
//   );
// };

// export default MenuItemComponent;
