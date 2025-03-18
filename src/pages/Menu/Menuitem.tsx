import React, { useState, useEffect } from "react";
import { Form, Input, Select, Button, Space, message } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { MdOutlineDragIndicator } from "react-icons/md";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

const { Option } = Select;

interface Category {
  ID: number;
  name: string;
  nameLng: string;
}

interface MenuItem {
  id: string;
  type: string;
  value: string;
  selectedValue: string;
  target: string;
  ID?: number;
}

interface AddRoleProps {
  fetchMenu: () => void;
  setIsDrawerOpen: (open: boolean) => void;
  record: { ID?: number } | null;
}

const MenuItemComponent: React.FC<AddRoleProps> = ({
  record,
  setIsDrawerOpen,
  fetchMenu,
}) => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  console.log(submitting);
  const [catlist, setCatList] = useState<Category[]>([]);
  const [paglist, setPagList] = useState<Category[]>([]);
  console.log("paglist", paglist);

  useEffect(() => {
    fetchDetails();
  }, [record, form]);

  useEffect(() => {
    fetchcategory();
    fetchpage();
  }, []);

  const fetchcategory = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/category/list/basic`,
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
        const Listpage = response.payload.map((cat: any) => ({
          ID: cat.ID,
          name: cat.name,
          nameLng: cat.nameLng,
        }));
        setCatList(Listpage);
      } else {
        console.error("Failed to fetch menu details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching menu details:", error);
    }
  };

  const fetchpage = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/page/active-list`,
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
        const Listpage = response.payload.map((cat: any) => ({
          ID: cat.uniqueId,
          name: cat.pageName,
          nameLng: cat.pageNameLng,
        }));
        // setCatList(Listpage);
        setPagList(Listpage);
      } else {
        console.error("Failed to fetch menu details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching menu details:", error);
    }
  };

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
            type:
              item.type === "Category"
                ? "Category"
                : item.type === "Page"
                ? "Page"
                : item.type === "Link"
                ? "Link"
                : "",
            value: item.text || "",
            selectedValue: item.textLng ? item.textLng : item.path,
            target: item.isTragetBlank === true ? "New Window" : "Same Window",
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

  const handleAdd = (index?: number) => {
    const newItem = {
      id: Date.now().toString(),
      type: "Link",
      value: "",
      selectedValue: "",
      target: "Same Window",
    };

    if (index !== undefined) {
      const newItems = [...items];
      newItems.splice(index + 1, 0, newItem);
      setItems(newItems);
    } else {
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
      const formattedItems = items.map((item, index) => {
        let menuText = "";
        let menuTextLng = "";
        let menuTypeName = item.type;
        let menuTypeId: number | null = null;
        let menuPath: string | null = null;

        if (item.type === "Category") {
          menuText = item.value;
          menuTextLng = item.selectedValue ? String(item.selectedValue) : "";
          const matchedCategory = catlist.find(
            (cat) => cat.name === item.value
          );
          menuTypeId = matchedCategory ? matchedCategory.ID : null;
        } else if (item.type === "Page") {
          menuText = item.value;
          menuTextLng = item.selectedValue ? String(item.selectedValue) : "";
          const matchedCategory = paglist.find(
            (cat) => cat.name === item.value
          );
          menuTypeId = matchedCategory ? matchedCategory.ID : null;
        } else if (item.type === "Link") {
          menuText = item.value;
          menuPath = item.selectedValue;
        }

        return {
          ID: 0,
          menuType: menuTypeName,
          menuTypeId: menuTypeId,
          menuText: menuText,
          menuTextLng: menuTextLng,
          menuPath: menuPath,
          isTragetBlank: item.target === "New Window" ? 1 : 0,
          priority: index + 1,
        };
      });

      console.log("formattedItems", formattedItems);

      const payload = {
        data: {
          parentMenuId: record?.ID || 100194,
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
        message.success("Menu Item updated successfully!");
        setIsDrawerOpen(false);
        fetchMenu();
      } else {
        message.error("Failed to update menu.");
      }
    } catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    } finally {
      // catch (error: any) {
      //       error
      //         ?.split(",")
      //         .map((e: string) => e.trim())
      //         .forEach((err: string) => message.error(err));
      //       console.log(error);
      //     }
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Form form={form} layout="vertical">
        <div className="grid grid-cols-2 gap-4">
          <Form.Item label="Menu Name (In Hindi)" name="url">
            <Input placeholder="Enter Name" disabled />
          </Form.Item>

          <Form.Item label="Menu Name (In English)" name="metaTitle">
            <Input placeholder="Enter Name" disabled />
          </Form.Item>
        </div>

        <p className="text-gray-600 font-semibold text-sm mb-5">
          You can add items to a menu by choosing a category or page.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="droppable">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef}>
                  {items.map((item, index) => (
                    <Draggable
                      key={item.id}
                      draggableId={item.id}
                      index={index}
                    >
                      {(provided) => (
                        <Space
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="flex mb-4 items-center"
                        >
                          {/* Drag Handle */}
                          <span
                            {...provided.dragHandleProps}
                            className="cursor-grab text-gray-500"
                          >
                            <MdOutlineDragIndicator size={20} />
                          </span>

                          {/* Select Type */}
                          <Select
                            value={item.type}
                            placeholder="Link to"
                            className="w-[170px]"
                            onChange={(value) => {
                              const newItems = [...items];
                              newItems[index] = {
                                ...newItems[index],
                                type: value,
                                value: "",
                                selectedValue: "",
                              };
                              setItems(newItems);
                            }}
                          >
                            <Option value="Category">Category</Option>
                            <Option value="Page">Page</Option>
                            <Option value="Link">Link</Option>
                          </Select>

                          {/* Dynamic Inputs Based on Type */}
                          {item.type === "Category" && (
                            <>
                              <Select
                                placeholder="Choose Category"
                                className="w-[170px]"
                                value={item.value || undefined}
                                onChange={(value) => {
                                  const category = catlist.find(
                                    (cat: any) => cat.name === value
                                  );
                                  const newItems = [...items];

                                  if (category) {
                                    newItems[index].value = category.name;
                                    newItems[index].selectedValue =
                                      category.nameLng;
                                  } else {
                                    newItems[index].selectedValue = "";
                                  }

                                  setItems(newItems);
                                }}
                              >
                                {catlist.map((category) => (
                                  <Option key={category.ID} value={category.name}>
                                    <div className="flex flex-col leading-tight min-h-[32px]">
                                       <span>{category.nameLng}</span>
                                      <span className="text-gray-400 text-[12px]">{category.name}</span>
                                    </div>
                                </Option>
                                ))}
                              </Select>

                              <Input
                                className="w-[170px]"
                                value={item.selectedValue}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].selectedValue =
                                    e.target.value;
                                  setItems(newItems);
                                }}
                                placeholder="Enter manually"
                              />
                            </>
                          )}

                          {item.type === "Page" && (
                            <>
                              <Select
                                placeholder="Choose Page"
                                className="w-[170px]"
                                value={item.value || undefined}
                                onChange={(value) => {
                                  const category = paglist.find(
                                    (cat: any) => cat.name === value
                                  );
                                  const newItems = [...items];

                                  if (category) {
                                    newItems[index].value = category.name;
                                    newItems[index].selectedValue =
                                      category.nameLng;
                                  } else {
                                    newItems[index].selectedValue = "";
                                  }

                                  setItems(newItems);
                                }}
                              >
                                {paglist.map((page) => (
                                  <Option key={page.ID} value={page.name}>
                                  <div className="flex flex-col leading-tight min-h-[32px]">
                                     <span>{page.nameLng}</span>
                                    <span className="text-gray-400 text-[12px]">{page.name}</span>
                                  </div>
                              </Option>
                                ))}
                              </Select>
                              <Input
                                className="w-[170px]"
                                value={item.selectedValue}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].selectedValue =
                                    e.target.value;
                                  setItems(newItems);
                                }}
                                placeholder="Enter manually"
                              />
                            </>
                          )}
                          {item.type === "Link" && (
                            <>
                              <Input
                                placeholder="Title"
                                className="w-[170px]"
                                value={item.value}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].value = e.target.value;
                                  setItems(newItems);
                                }}
                              />
                              <Input
                                placeholder="URL"
                                className="w-[170px]"
                                value={item.selectedValue}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].selectedValue =
                                    e.target.value;
                                  setItems(newItems);
                                }}
                              />
                            </>
                          )}

                          {/* Target Selection */}
                          <Select
                            value={item.target}
                            className="w-[170px]"
                            onChange={(value) => {
                              const newItems = [...items];
                              newItems[index].target = value;
                              setItems(newItems);
                            }}
                          >
                            <Option value="Same Window">Same Window</Option>
                            <Option value="New Window">New Window</Option>
                          </Select>

                          {/* Add & Delete Buttons */}
                          <div className="flex gap-3 ml-7">
                            <button
                              className="btn"
                              // icon={<PlusOutlined />}
                              onClick={() => handleAdd(index)}
                            >
                              <PlusOutlined />
                            </button>
                            <Button
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleMenuItemDelete(item.id)}
                            />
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
        </div>
        {items.length === 0 && (
          <button
            type="button"
            onClick={() => handleAdd()}
            className="border border-dashed border-gray-300 bg-transparent px-4 py-2 rounded-md flex items-center justify-center w-full hover:bg-gray-100"
          >
            <PlusOutlined /> Add New
          </button>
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
