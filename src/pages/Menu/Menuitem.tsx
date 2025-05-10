import React, { useState, useEffect } from "react";
import { Form, Input, Select, Button, Space, message, Checkbox } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { MdOutlineDragIndicator } from "react-icons/md";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { IconPicker } from "../../components/IconPicker";
import * as LucideIcons from "react-icons/lu";
import { IconBaseProps } from "react-icons";

const { Option } = Select;

interface Category {
  ID: number;
  name: string;
  nameLng: string;
}

interface AddRoleProps {
  fetchMenu: () => void;
  setIsDrawerOpen: (open: boolean) => void;
  record: { ID?: number } | null;
  isDrawerOpen: any;
}

const MenuItemComponent: React.FC<AddRoleProps> = ({
  record,
  setIsDrawerOpen,
  fetchMenu,
  isDrawerOpen,
}) => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<any>([]);
  const [catlist, setCatList] = useState<Category[]>([]);
  const [paglist, setPagList] = useState<Category[]>([]);
  const [constent, setConstant] = useState<any>([]);
  const [menutype, setMenutype] = useState<any[]>([]);

  // Icon picker
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  // Add a state to track which item we're editing
  const [currentEditingIndex, setCurrentEditingIndex] = useState<number | null>(
    null
  );

  // Update these handlers to work with the specific item
  const handleOpenPicker = (index: number) => {
    setCurrentEditingIndex(index);
    setIsPickerOpen(true);
  };

  const handleClosePicker = () => {
    setIsPickerOpen(false);
    setCurrentEditingIndex(null);
  };

useEffect(()=>{
  if(isDrawerOpen){
    fetchDetails();
    fetchmenu();
  }
},[isDrawerOpen])


  useEffect(() => {
    fetchDetails();
    fetchmenu();
  }, [record, form]);

  useEffect(() => {
    fetchcategory();
    fetchpage();
    fetchmenu();
    fetchContent();
  }, []);

  const fetchmenu = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/menu/list/menu-types`,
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
          key: cat.key,
          label: cat.label,
        }));
        // setCatList(Listpage);
        setMenutype(Listpage);
      } else {
        message.error("Failed to fetch menu details or invalid status", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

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
        message.error("Failed to fetch menu details or invalid status", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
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
        message.error("Failed to fetch menu details or invalid status", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const fetchContent = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/menu/list/static-page-link`,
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
        const Listpage = response.payload.map((cont: any) => ({
          ID: cont.ID,
          pageTitle: cont.pageTitle,
          pageSlug: cont.pageSlug,
          pageTitleLng: cont.pageTitleLng
        }));
        setConstant(Listpage);
      } else {
        message.error("Failed to fetch menu details or invalid status", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const fetchDetails = async () => {
    if (!record?.ID) {
      // message.error("No menu ID available");
      return;
    }
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/menu/${record.ID}/details`,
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
              item.type === "categories"
                ? "categories"
                : item.type === "page"
                  ? "page"
                : item.type === "static-page"
                ? "static-page"
                  : item.type === "link"
                    ? "link"
                    : "",
            value: item.text || "",
            selectedValue: item.textLng ? item.textLng : item.path,
            // target: item.isTragetBlank === "Same Window" ? "Same Window" : "New Window",
            // target: item.isTragetBlank === true ? "New Window" : "Same Window",
            target: item.isTargetBlank ? "New Window" : "Same Window",
            showSubCategory: item.showSubCategory === 1,
            icon: item.icon || null,
          }));
          setItems(formattedItems);
        }
      } else {
        message.error("Failed to fetch menu details or invalid status", 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const handleAdd = (index?: number) => {
    const newItem = {
      id: Date.now().toString(),
      type: "link",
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
    setItems(items.filter((item: any) => item.id !== id));
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const newItems = [...items];
    const [movedItem] = newItems.splice(result.source.index, 1);
    newItems.splice(result.destination.index, 0, movedItem);
    setItems(newItems);
  };



  // Update the icon picker handlers
  const handleSelectIcon = (svgString: string,) => { //iconName: string
    if (currentEditingIndex !== null) {
      const newItems = [...items];
      // Store both the SVG string and icon name if needed
      newItems[currentEditingIndex].icon = svgString; // Or svgString if you prefer
      setItems(newItems);
    }
    handleClosePicker();
  };

  // Create a proper icon renderer function
  const renderIcon = (icon: string | undefined) => {
    if (!icon) return null;

    // First check if it's an SVG string
    if (icon.startsWith("<svg")) {
      return <div dangerouslySetInnerHTML={{ __html: icon }} />;
    }

    // Otherwise try to render as Lucide icon
    const IconComponent = LucideIcons[
      icon as keyof typeof LucideIcons
    ] as React.FC<IconBaseProps>;
    return IconComponent ? <IconComponent size={24} /> : null;
  };

  const handleSubmit = async () => {
    try {
      // setSubmitting(true);
      const formattedItems = items.map((item: any, index: any) => {
        let menuText = "";
        let menuTextLng = "";
        let menuTypeName = item.type;
        let menuTypeId: number | null = null;
        let menuPath: string | null = null;
        let showSubCategory: number | null = null;

        if (item.type === "categories") {
          menuText = item.value;
          menuTextLng = item.selectedValue ? String(item.selectedValue) : "";
          const matchedCategory = catlist.find(
            (cat) => cat.name === item.value
          );
          menuTypeId = matchedCategory ? matchedCategory.ID : null;
          showSubCategory = item.showSubCategory === true ? 1 : 0;
        } else if (item.type === "page") {
          menuText = item.value;
          menuTextLng = item.selectedValue ? String(item.selectedValue) : "";
          const matchedCategory = paglist.find(
            (cat) => cat.name === item.value
          );
          menuTypeId = matchedCategory ? matchedCategory.ID : null;
        }
         else if (item.type === "link") {
          menuText = item.value;
          menuPath = item.selectedValue;
        }

        // else if (item.type === "static-page") {
        //   menuText = item.value;
        //   menuTextLng = item.selectedValue ? String(item.selectedValue) : "";
        //   menuPath = item.selectedValue;
        // }

        else if (item.type === "static-page") {
          const matchedStaticPage = constent.find(
            (page: any) => page.pageTitle === item.value
          );
          menuText = item.value;
          menuTextLng = item.selectedValue 
            ? String(item.selectedValue) 
            : matchedStaticPage?.pageTitleLng || "";
          menuPath = matchedStaticPage?.pageSlug || "";
        }
        

        const formattedItem: any = {
          ID: 0,
          menuType: menuTypeName,
          menuTypeId: menuTypeId,
          menuText: menuText,
          menuTextLng: menuTextLng,
          menuPath: menuPath,
          isTragetBlank: item.target === "New Window" ? 1 : 0,
          priority: index + 1,
          menuIcon: item.icon || null,
        };

        // Add showSubCategory only if item type is "categories"
        if (item.type === "categories") {
          formattedItem.showSubCategory = showSubCategory;
        }

        return formattedItem;
      });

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
        message.error("Failed to update menu.", 2);
      }
    } catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    } finally {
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
        <div className="p-4">
          <IconPicker
            isOpen={isPickerOpen}
            onClose={handleClosePicker}
            onSelect={handleSelectIcon}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 mx-auto">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="droppable">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef}>
                  {items.map((item: any, index: any) => (
                    <Draggable
                      key={item.id}
                      draggableId={item.id}
                      index={index}
                    >
                      {(provided) => (
                        <Space
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="grid grid-cols-[minmax(20px,20px)_repeat(4,minmax(9rem,1fr))_minmax(10rem,1fr)] items-center place-items-stretch w-full gap-3 mb-4"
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
                            className="!w-full max-w-[20rem]"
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
                            {menutype.map((menu) => (
                              <Select.Option key={menu.key} value={menu.key}>
                                {menu.label}
                              </Select.Option>
                            ))}
                          </Select>

                          {/* Dynamic Inputs Based on Type */}
                          {item.type === "categories" && (
                            <>
                              <Select
                                placeholder="Choose Category"
                                allowClear
                                showSearch
                                className="!w-full max-w-[20rem]"
                                optionFilterProp="label"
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
                                  }
                                  //  else {
                                  //   newItems[index].selectedValue = "";
                                  // }
                                  else {
                                    // When cleared
                                    newItems[index] = {
                                      ...newItems[index],
                                      value: "",
                                      selectedValue: "",
                                      pageSlug: ""
                                    };
                                  }

                                  setItems(newItems);
                                }}
                                filterOption={(input, option) => {
                                  const label = (
                                    option?.label as string
                                  )?.toLowerCase();
                                  const value = (
                                    option?.value as string
                                  )?.toLowerCase();
                                  const searchInput = input.toLowerCase();

                                  return (
                                    label.includes(searchInput) ||
                                    value.includes(searchInput)
                                  );
                                }}
                              >
                                {catlist.map((category) => (
                                  <Option
                                    key={category.ID}
                                    value={category.name}
                                    label={category.nameLng}
                                  >
                                    <div className="flex flex-col leading-tight min-h-[32px]">
                                      <span>{category.nameLng}</span>
                                      <span className="text-gray-400 text-[12px]">
                                        {category.name}
                                      </span>
                                    </div>
                                  </Option>
                                ))}
                              </Select>

                              <Input
                                className="!w-full max-w-[20rem]"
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

                          {item.type === "page" && (
                            <>
                              <Select
                                placeholder="Choose Page"
                                className="!w-full max-w-[20rem]"
                                allowClear
                                showSearch
                                optionFilterProp="label"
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
                                  } 
                                  // else {
                                  //   newItems[index].selectedValue = "";
                                  // }
                                  else {
                                    // When cleared
                                    newItems[index] = {
                                      ...newItems[index],
                                      value: "",
                                      selectedValue: "",
                                      pageSlug: ""
                                    };
                                  }

                                  setItems(newItems);
                                }}
                                filterOption={(input, option) => {
                                  const label = (
                                    option?.label as string
                                  )?.toLowerCase();
                                  const value = (
                                    option?.value as string
                                  )?.toLowerCase();
                                  const searchInput = input.toLowerCase();

                                  return (
                                    label.includes(searchInput) ||
                                    value.includes(searchInput)
                                  );
                                }}
                              >
                                {paglist.map((page) => (
                                  <Option
                                    key={page.ID}
                                    value={page.name}
                                    label={page.nameLng}
                                  >
                                    <div className="flex flex-col leading-tight min-h-[32px]">
                                      <span>{page.nameLng}</span>
                                      <span className="text-gray-400 text-[12px]">
                                        {page.name}
                                      </span>
                                    </div>
                                  </Option>
                                ))}
                              </Select>
                              <Input
                                className="!w-full max-w-[20rem]"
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

                          {item.type === "link" && (
                            <>
                              <Input
                                placeholder="Title"
                                className="!w-full max-w-[20rem]"
                                value={item.value}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].value = e.target.value;
                                  setItems(newItems);
                                }}
                              />
                              <Input
                                placeholder="URL"
                                className="!w-full max-w-[20rem]"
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
                          {item.type === "static-page" && (
                            <>
                              <Select
                                placeholder="Choose Static-Content"
                                allowClear
                                showSearch
                                className="!w-full max-w-[20rem]"
                                optionFilterProp="label"
                                value={item.value || undefined}
                                onChange={(value) => {
                                  const contentItem = constent.find(
                                    (cont: any) => cont.pageTitle === value
                                  );
                                  const newItems = [...items];

                                  if (contentItem) {
                                    newItems[index].value = contentItem.pageTitle;
                                    newItems[index].selectedValue = contentItem.pageTitleLng;
                                  }
                                  //  else {
                                  //   newItems[index].selectedValue = "";
                                  // }
                                  else {
                                    // When cleared
                                    newItems[index] = {
                                      ...newItems[index],
                                      value: "",
                                      selectedValue: "",
                                      pageSlug: ""
                                    };
                                  }

                                  setItems(newItems);
                                }}
                                filterOption={(input, option) => {
                                  const label = (option?.label as string)?.toLowerCase();
                                  const value = (option?.value as string)?.toLowerCase();
                                  const searchInput = input.toLowerCase();

                                  return (
                                    label.includes(searchInput) ||
                                    value.includes(searchInput)
                                  );
                                }}
                              >
                                {constent.map((cont: any) => (
                                  <Option
                                    key={cont.pageTitle} 
                                    value={cont.pageTitle}
                                    label={cont.pageTitle}
                                  >
                                  <div className="flex flex-col leading-tight min-h-[32px]">
                                      <span>{cont.pageTitleLng}</span>
                                      <span className="text-gray-400 text-[12px]">
                                        {cont.pageTitle}
                                      </span>
                                    </div>
                                  </Option>
                                ))}
                              </Select>

                              <Input
                                className="!w-full max-w-[20rem]"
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

                          {/* Target Selection */}
                          <Select
                            value={item.target}
                            className="!w-full max-w-[20rem]"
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
                          <div
                            className={`flex gap-3 ${item.type === "categories" ? "ml-3" : "ml-10"
                              }`}
                          >
                            {item.type === "categories" && (
                              <Checkbox
                                checked={item.showSubCategory}
                                onChange={(e) => {
                                  const newItems = [...items];
                                  newItems[index].showSubCategory =
                                    e.target.checked;
                                  setItems(newItems);
                                }}
                              />
                            )}

                            <button
                              className="btn2 relative p-2 rounded hover:bg-gray-100 transition-colors"
                              onClick={() => handleOpenPicker(index)}
                            >
                              {item.icon ? (
                                <div>
                                  {renderIcon(item.icon)}
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newItems = [...items];
                                      newItems[index].icon = undefined;
                                      setItems(newItems);
                                    }}
                                    title="Remove"
                                    className="absolute -top-1 -right-1 bg-white rounded-full w-4 h-4 flex items-center justify-center shadow-sm border border-gray-200 text-red-500 text-xs cursor-pointer hover:bg-red-50 transition-colors"
                                  >
                                    ×
                                  </span>
                                </div>
                              ) : (
                                <div className="w-[24px] h-[24px] flex items-center justify-center">
                                  <LucideIcons.LuImage className="text-gray-400 w-5 h-5" />
                                </div>
                              )}
                            </button>
                            <button
                              className="btn"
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
