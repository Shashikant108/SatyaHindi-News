import React, { useState } from "react";
import { Form, Input, Select, Button, Space } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { MdOutlineDragIndicator } from "react-icons/md";

const { Option } = Select;

interface MenuItem {
  id: string;
  type: string;
  value: string;
  selectedValue: string;
  target: string;
}

const MenuItemComponent: React.FC = () => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<MenuItem[]>([]);

  const handleAdd = () => {
    setItems([
      ...items,
      { id: Date.now().toString(), type: "Page", value: "", selectedValue: "", target: "Same Window" },
    ]);
  };

  // const handleMenuItemDelete = (id: string) => {
  //   setItems(items.filter((item) => item.id !== id));
  // };

  const handleMenuItemDelete = (id: any) => {
    const updatedItems = items.filter((item) => item.id !== id);
    setItems(updatedItems.length > 0 ? updatedItems : []);
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const newItems = [...items];
    const [movedItem] = newItems.splice(result.source.index, 1);
    newItems.splice(result.destination.index, 0, movedItem);
    setItems(newItems);
  };

  return (
    <div>
      <Form form={form} layout="vertical" initialValues={{ standout: "No" }}>
        <div className="grid grid-cols-2 gap-4">
          <Form.Item label="Name (In Hindi)" name="url">
            <Input placeholder="Enter Name" disabled />
          </Form.Item>

          <Form.Item label="Name (In English)" name="metaTitle">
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
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[index].value = e.target.value;
                                setItems(newItems);
                              }}
                            />
                            <Input
                              placeholder="URL"
                              className="w-40"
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
                          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} />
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
          <Button type="dashed" onClick={handleAdd} icon={<PlusOutlined />} block>
            Add New Item
          </Button>
        )}
      </Form>
    </div>
  );
};

export default MenuItemComponent;
