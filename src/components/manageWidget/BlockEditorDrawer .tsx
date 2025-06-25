
import { useState, useRef } from "react";
import { Drawer, Button, Form, Input, Select, Row, Col, Switch } from "antd";
import { PlusOutlined, CloseOutlined } from "@ant-design/icons";

interface Widget {
    id: string;
    title: string;
    redirectUrl: string;
    targetWindow: string;
    widgetType: string;
    isPaged: boolean;
}

interface WidgetDrawerProps {
    open: boolean;
    onClose: () => void;
}

export const BlockEditorDrawer = ({ open, onClose }: WidgetDrawerProps) => {
    const [blocks, setBlocks] = useState<Widget[]>([]);
    const [selectedBlock, setSelectedBlock] = useState<Widget | null>(null);
    const [form] = Form.useForm();
    const [draggedBlock, setDraggedBlock] = useState<Widget | null>(null);
    const nextId = useRef(1);

    const addBlock = () => {
        const newBlock: Widget = {
            id: `block-${nextId.current++}`,
            title: "New Widget",
            redirectUrl: "",
            targetWindow: "_self",
            widgetType: "always",
            isPaged: false,
        };
        setBlocks((prev) => [...prev, newBlock]);
        setSelectedBlock(newBlock);
        form.setFieldsValue(newBlock);
    };

    const handleDragStart = (block: Widget) => {
        setDraggedBlock(block);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (!draggedBlock || draggedBlock.id === blocks[index].id) return;

        const reordered = [...blocks];
        const draggedIndex = reordered.findIndex((b) => b.id === draggedBlock.id);
        reordered.splice(draggedIndex, 1);
        reordered.splice(index, 0, draggedBlock);
        setBlocks(reordered);
    };

    const handleDragEnd = () => {
        setDraggedBlock(null);
    };

    const updateBlock = async () => {
        try {
            const values = await form.validateFields();
            if (!selectedBlock) return;

            const updated = blocks.map((block) =>
                block.id === selectedBlock.id ? { ...block, ...values } : block
            );
            setBlocks(updated);
            setSelectedBlock((prev) => (prev ? { ...prev, ...values } : null));
        } catch (err) {
            // Form validation failed
        }
    };

    const removeBlock = (id: string) => {
        const updated = blocks.filter((block) => block.id !== id);
        setBlocks(updated);
        if (selectedBlock?.id === id) {
            setSelectedBlock(null);
            form.resetFields();
        }
    };

    return (
        <Drawer
            title="Widget"
            width="65%"
            onClose={onClose}
            open={open}
            bodyStyle={{ paddingBottom: 80 }}
            extra={
                <button onClick={addBlock} className="btn2" >
                    <PlusOutlined /> Add Widget
                </button>
            }
        >
            <div className="flex h-full">
                {/* Left Panel: Widget List */}
                <div className="w-[25%] h-[calc(100vh-115px)]  overflow-y-auto   border-gray-200 bg-white">
                    {blocks.map((block, index) => (
                        <div
                            key={block.id}
                            draggable
                            onDragStart={() => handleDragStart(block)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDragEnd={handleDragEnd}
                            onClick={() => {
                                setSelectedBlock(block);
                                form.setFieldsValue(block);
                            }}
                            className={`group p-3 mb-3 rounded-md shadow-sm cursor-pointer transition-all duration-150 border-l-4 border-gray-300 ${selectedBlock?.id === block.id
                                ? "bg-gray-50 border-y border-l border-r-0 border-gray-500 rounded-r-none "
                                : "bg-gray-100 border hover:bg-gray-100 mr-3"
                                } ${draggedBlock?.id === block.id ? "opacity-50" : "opacity-100"}`}
                        >
                            <div

                                className={`flex justify-between items-center ${selectedBlock?.id === block.id
                                    ? "text-gray-800 "
                                    : ""
                                    } `}

                            >
                                <span className="text-sm font-medium ">{block.title}</span>
                                <Button
                                    type="text"
                                    icon={<CloseOutlined />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeBlock(block.id);
                                    }}
                                    className=" group-hover:opacity-100 transition-opacity"
                                    style={{ color: "#ff4d4f" }}
                                />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right Panel: Widget Form */}
                <div className={`flex-1 h-[calc(100vh-115px)] pl-6 ${selectedBlock ? "bg-gray-50 border-y border-r border-l-0 border-gray-500 rounded-r-md p-6" : ""}`}>
                    {selectedBlock ? (
                        <Form
                            form={form}
                            layout="vertical"
                            initialValues={selectedBlock}
                            onFinish={updateBlock}
                            className=" "
                        >
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item label="* Title" name="title" rules={[{ required: true }]}>
                                        <Input
                                            onBlur={updateBlock}
                                            placeholder="Enter widget title"
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="Redirect URL" name="redirectUrl">
                                        <Input placeholder="https://example.com" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item label="Target Window" name="targetWindow">
                                        <Select>
                                            <Select.Option value="_self">Same Window</Select.Option>
                                            <Select.Option value="_blank">New Window</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="Widget Type" name="widgetType">
                                        <Select>
                                            <Select.Option value="always">Always</Select.Option>
                                            <Select.Option value="conditional">Conditional</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item label="Is Paged" name="isPaged" valuePropName="checked">
                                        <Switch />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item>
                                <button className="btn">
                                    Save Changes
                                </button>
                            </Form.Item>
                        </Form>
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            <p>Select or add a widget to begin editing.</p>
                        </div>
                    )}
                </div>
            </div>

        </Drawer>
    );
};
