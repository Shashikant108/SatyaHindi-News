import React, { useState } from "react";
import {  Input, Select, Button, Row, Col, Checkbox, Space, Dropdown, Menu } from "antd";
import { PlusOutlined, DeleteOutlined, DownloadOutlined, DownOutlined, MinusOutlined } from "@ant-design/icons";

interface BlockRow {
  isExpanded: any;
  id: string;
  title: string;
  requireWrapping: boolean;
  layout: number[];
}

const { Option } = Select;

const PageBlocks: React.FC = () => {
//   const [form] = Form.useForm();

  const rowLayouts: { [key: string]: number[] } = {
    "12": [12],
    "6-6": [6, 6],
    "4-8": [4, 8],
    "8-4": [8, 4],
    "4-4-4": [4, 4, 4],
    "3-3-3-3": [3, 3, 3, 3],
  };

  const actionMenu = (
    <Menu>
      <Menu.Item key="save" >
        Save This Page
      </Menu.Item>
      <Menu.Item key="view" >
        View This Page
      </Menu.Item>
    </Menu>
  );
  

  const [rows, setRows] = useState<BlockRow[]>([
    {
      id: `row-${Date.now()}`,
      title: "",
      requireWrapping: false,
      layout: rowLayouts["12"],
      isExpanded: true,
    },
  ]);

  const toggleRow = (rowId: string) => {
    setRows(rows.map(row =>
      row.id === rowId
        ? { ...row, isExpanded: !row.isExpanded }
        : row
    ));
  };

  const addRow = (layout: string, index: number) => {
    const newRow: BlockRow = {
      id: `row-${Date.now()}`,
      title: "",
      requireWrapping: false,
      layout: rowLayouts[layout],
      isExpanded: true,  // Set new row as expanded by default
    };
  
    const updatedRows = [
      ...rows.slice(0, index + 1),
      newRow,
      ...rows.slice(index + 1),
    ];
  
    setRows(updatedRows);
  };

  const removeRow = (rowId: string) => {
    setRows(rows.filter((row) => row.id !== rowId));
  };

  const getDropdownMenu = (index: number) => (
    <Menu onClick={({ key }) => addRow(key as string, index)}>
      <Menu.Item key={"12"} className="!px-[2px] !py-[2px]">
        <div className="w-full flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-3 py-[1px] w-[100%]">12</span>
        </div>
      </Menu.Item>
      <Menu.Item key={"6-6"} className="!px-[2px] !py-[2px]">
        <div className="flex justify-center text-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-3 py-[1px] w-[50%] border-r border-dashed border-zinc-500">
            6
          </span>
          <span className="px-3 py-[1px] w-[50%]">6</span>
        </div>
      </Menu.Item>
      <Menu.Item key={"8-4"} className="!px-[2px] !py-[2px]">
        <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-4 py-[1px] flex-1 border-r border-dashed border-zinc-500">
            8
          </span>
          <span className="px-1 py-[1px] flex-1">4</span>
        </div>
      </Menu.Item>
      <Menu.Item key={"4-8"} className="!px-[2px] !py-[2px]">
        <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-1 py-[1px] flex-1 border-r border-dashed border-zinc-500">
            4
          </span>
          <span className="px-4 py-[1px] flex-1">8</span>
        </div>
      </Menu.Item>
      <Menu.Item key={"4-4-4"} className="!px-[2px] !py-[2px]">
        <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
            4
          </span>
          <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
            4
          </span>
          <span className="px-[10px] py-[1px] flex-1">4</span>
        </div>
      </Menu.Item>
      <Menu.Item key={"3-3-3-3"} className="!px-[2px] !py-[2px]">
        <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
          <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
            3
          </span>
          <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
            3
          </span>
          <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
            3
          </span>
          <span className="px-[10px] py-[1px] flex-1">3</span>
        </div>
      </Menu.Item>
    </Menu>
  );

  return (
    <div >
      {/* <h1 className="text-lg font-bold mb-4">Page Blocks</h1> */}
      <div className="bg-white p-4 rounded-md shadow-md">
      <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
          <Col>
            {/* Left side empty */}
          </Col>
          <Col>
            <Dropdown overlay={actionMenu} trigger={["click"]}>
              <button type="button" className="btn">
                Action <DownOutlined />
              </button>
            </Dropdown>
          </Col>
        </Row>

        <Row gutter={16} align="bottom" style={{ marginBottom: "50px" }}>
          <Col flex="1">
            <div style={{ marginBottom: "4px" }}>Page Name (In Hindi)</div>
            <Input placeholder="Testing Page Hindi" />
          </Col>
          <Col flex="1">
            <div style={{ marginBottom: "4px" }}>Page Name (In English)</div>
            <Input placeholder="Testing Page English" />
          </Col>
          <Col>
            <div style={{ marginBottom: "4px" }}>Is Home Page?</div>
            <Select defaultValue="yes" style={{ width: 120 }}>
              <Option value="yes">Yes</Option>
              <Option value="no">No</Option>
            </Select>
          </Col>
        </Row>

        {rows.map((row, index) => (
          <React.Fragment key={row.id}>
            <div
              style={{
                marginBottom: "24px",
                border: "1px dashed #ff4d4f",
                padding: "20px",
                borderRadius: "4px",
                background: "#e5eefc"
              }}
            >
              <div
                style={{
                  marginBottom: "16px",
                  paddingBottom: "16px",
                }}
              >
                <Row align="middle" style={{ width: "100%" }}>
                  <Col flex="auto" style={{ marginRight: "16px" }}>
                    <Input
                      placeholder="Enter title of the row (Optional)"
                      bordered={false}
                      style={{ 
                        paddingLeft: 0, 
                        borderRadius: 0, 
                        borderBottom: "1.5px solid #ff4d4f",
                        width: '50%', 
                        display: 'inline-block'
                      }}
                    />
                  </Col>
                  <Col>
                    <Space>
                      <Checkbox>
                        <span>Require Wrapping</span>
                      </Checkbox>
                      <Button type="text" icon={<DownloadOutlined />} />
                      <Button
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => removeRow(row.id)}
                      />
                      {/* <Button type="text" icon={<PlusOutlined />} /> */}
                      <Button 
                                    type="text" 
                                    icon={row.isExpanded ? <MinusOutlined /> : <PlusOutlined />}
                                    onClick={() => toggleRow(row.id)}
                                  />
                    </Space>
                  </Col>
                </Row>
              </div>

              {row.isExpanded && (
                            <Row gutter={16}>
                              {row.layout.map((col, colIndex) => {
                                const span = col * 2;
                                return (
                                  <Col key={colIndex} span={span}>
                                    <div
                                      style={{
                                        height: "50px",
                                        border: "1px dashed #d9d9d9",
                                        borderRadius: "2px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        backgroundColor: "#fafafa",
                                      }}
                                    >
                                      <Button
                                        type="text"
                                        icon={<PlusOutlined />}
                                        style={{
                                          width: "32px",
                                          height: "32px",
                                          borderRadius: "50%",
                                          background: "#f0f0f0",
                                        }}
                                      />
                                    </div>
                                  </Col>
                                );
                              })}
                            </Row>
                          )}
            </div>
            <Row justify="center" style={{ marginTop: "16px", marginBottom: '16px' }}>
              <Dropdown overlay={getDropdownMenu(index)} trigger={["click"]}>
                <Button type="text" icon={<PlusOutlined />}>
                  Add Row
                </Button>
              </Dropdown>
            </Row>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default PageBlocks;