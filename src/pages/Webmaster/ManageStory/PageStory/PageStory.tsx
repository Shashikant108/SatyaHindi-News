import { useState, useEffect, FC } from "react";
import { Input, Select, Button, Row, Col, Space,  Form,  Drawer, Tooltip } from "antd";
import { PlusOutlined, DeleteOutlined,  MinusOutlined } from "@ant-design/icons";
import featuredFetch from "../../../../utils/featured-fetch";
import { ApiResult } from "../../../../utils/api-common";
import { MdOutlinePlaylistAddCheckCircle, MdOutlinePlaylistAddCircle } from "react-icons/md";

import Story from "./story";
import Page from "../../../Page/Page";

interface BlockRow {
  isExpanded: any;
  id: string;
  title: string;
  requireWrapping: boolean;
  layout: number[];
}
interface PageBlockProps {
  record: any | null;
  setOpenPageBlocks: any
}
const PageStory: FC<PageBlockProps> = ({ record, setOpenPageBlocks }) => {


  const [form] = Form.useForm();
  const [editInfo, setEditInfo] = useState<{ [key: string]: any }>({});
  const [pageId, setPageId] = useState(null);
  console.log(pageId)
  console.log(setOpenPageBlocks)


  const [blockOptions, setBlockOptions] = useState([{ value: 100, label: "No Block Required" }]);
  const [tempOptions, setTempOptions] = useState([]);
  const [openDrawer, setOpenDrawer] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState<Page | null>(null);




  const rowLayouts: { [key: string]: number[] } = {
    "12": [12],
    "6-6": [6, 6],
    "4-8": [4, 8],
    "8-4": [8, 4],
  };


  const [rows, setRows] = useState<BlockRow[]>([
    {
      id: `row-${Date.now()}`,
      title: "",
      requireWrapping: false,
      layout: rowLayouts["12"],
      isExpanded: true,
    },
  ]);


  useEffect(() => {
    if (record) {

      const formattedBlocks = (rows || []).flatMap((row) =>
        row.layout.map((col: any) => ({
          blockId: col.blockId || null,
          templateId: col.templateId || null,
          contentCount: col.contentCount || null,
          displayLogic: col.displayLogic || null,
          isPaged: col.isPaged || null,
          redirect_url: col.redirect_url || "",
          title: col.title || "",
          linkText: col.linkText || "",
          targetWindow: col.targetWindow || "",
          desktopWidth: col.desktopWidth || "",
          mobileWidth: col.mobileWidth || "",
          appWidth: col.appWidth || "",
        }))
      );

      form.setFieldsValue({
        pageNameHindi: record.nameLng || "",
        pageNameEnglish: record.name || "",
        blocks: formattedBlocks, // Set blocks correctly
      });

      setPageId(record.pageId);
    }
  }, [record, form]);

  useEffect(() => {
    if (editInfo?.payload) {
      const blocks = editInfo.payload.blocks || [];
      const formattedValues: any = { rows: [] };

      let currentRow: any = null;

      blocks.forEach((block: any, index: any) => {
        if (block.desktopWidth === "full") {
          formattedValues.rows.push({
            id: `row-${block.id || index}`,
            layout: [block],
            isExpanded: true,
          });
          currentRow = null;
        } else if (block.desktopWidth === "half") {
          if (!currentRow || currentRow.totalSpan >= 12) {
            currentRow = {
              id: `row-${block.id || index}`,
              layout: [],
              totalSpan: 0,
              isExpanded: true,
            };
            formattedValues.rows.push(currentRow);
          }
          currentRow.layout.push(block);
          currentRow.totalSpan += 6;
        } else if (["quarter", "3-quarter"].includes(block.desktopWidth)) {
          let blockSpan = block.desktopWidth === "quarter" ? 4 : 8;
          if (!currentRow || currentRow.totalSpan + blockSpan > 12) {
            currentRow = {
              id: `row-${block.id || index}`,
              layout: [],
              totalSpan: 0,
              isExpanded: true,
            };
            formattedValues.rows.push(currentRow);
          }

          currentRow.layout.push(block);
          currentRow.totalSpan += blockSpan;

          if (currentRow.totalSpan === 12) {
            currentRow = null;
          }
        }
      });

      form.setFieldsValue(formattedValues);
      setRows(formattedValues.rows);
      setPageId(editInfo.payload.pageId);
    }
  }, [editInfo, form]);



  const fetchPageBlocksDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `/block/page-block-details?pageId=${record.pageId}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload?.blocks) {
        setEditInfo(response);

      } else {
        console.error("Blocks is not an array");
      }


    } catch (error) {
      console.error("Error fetching active blocks:", error);
    }
  };

  useEffect(() => {
    fetchPageBlocksDetails();
  }, []);

  // const handleSave = async () => {
  //   try {
  //     const formValues = form.getFieldsValue(true);

  //     const formattedBlocks = formValues.rows.flatMap((row: any) =>
  //       row.layout.map((block: any) => ({
  //         blockId: block.blockId || null,
  //         templateId: block.templateId || null,
  //         contentCount: block.contentCount ?? 0,
  //         displayLogic: block.displayLogic ?? 0,
  //         isPaged: block.isPaged ?? 0,
  //         redirect_url: block.redirect_url || "",
  //         title: block.title || "",
  //         linkText: block.linkText || "",
  //         targetWindow: block.targetWindow || "self",
  //         desktopWidth: block.desktopWidth || "full",
  //         mobileWidth: block.mobileWidth || "full",
  //         appWidth: block.appWidth || "full",
  //       }))
  //     );

  //     const finalData = {
  //       pageId: pageId,
  //       blocks: formattedBlocks.filter((block: any) => block.blockId),
  //     };

  //     const isEditMode = editInfo.payload && Array.isArray(editInfo.payload.blocks) && editInfo.payload.blocks.length > 0;
  //     const response = await featuredFetch<ApiResult<{ message: string }>>({
  //       input: isEditMode ? `/block/page-block-update` : `/block/page-block`,
  //       init: {
  //         method: isEditMode ? "PUT" : "POST",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //         },
  //         body: JSON.stringify(finalData),
  //       },
  //     });

  //     if (response) {
  //       setOpenPageBlocks(false);
  //       form.resetFields();
  //       message.success(response.message);
  //       setEditInfo({})
  //     }
  //   } catch (error) {
  //     console.error("Validation Error:", error);
  //     message.error("Please fill all required fields!");
  //   }
  // };

  const fetchActiveBlocks = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `/block/active-list`,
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
        if (response.status === 1 && Array.isArray(response.payload)) {
          setBlockOptions([
            { value: 100, label: "No Block Required" },
            ...response.payload.map((block: any) => ({
              value: block.uniqueId,
              label: block.blockName,
            })),
          ]);
        }
      } else {
        console.error("Failed to fetch active blocks");
      }
    } catch (error) {
      console.error("Error fetching active blocks:", error);
    }
  };

  const fetchTemplate = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `templates/list`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload?.data) {
        setTempOptions(
          response.payload.data.map((temp: any) => ({
            value: temp.ID,
            label: temp.nameLng || temp.name,
          }))
        );
      } else {
        console.error("Failed to fetch active blocks");
      }
    } catch (error) {
      console.error("Error fetching active blocks:", error);
    }
  };


  useEffect(() => {
    fetchActiveBlocks();
    fetchTemplate();
    fetchPageBlocksDetails();
  }, [record]);

  const toggleRow = (rowId: string) => {

    setRows(rows.map(row =>
      row.id === rowId
        ? { ...row, isExpanded: !row.isExpanded }
        : row
    ));
  };
  const removeRow = (rowId: string) => {
    setRows(rows.filter((row) => row.id !== rowId));
  };


  const handleStoryOpen = (record: any) => {
    setSelectedRecord(record);  
    setOpenDrawer(true);        
  };


  return (
    <>
      <Form layout="vertical" form={form}>
        <Row gutter={16} align="bottom" style={{ marginBottom: "5px" }}>
          <Col flex="1">
            <Form.Item label="Page Name (In Hindi)" name="pageNameHindi">
              <Input placeholder="Testing Page Hindi" disabled />
            </Form.Item>
          </Col>
          <Col flex="1">
            <Form.Item label="Page Name (In English)" name="pageNameEnglish">
              <Input placeholder="Testing Page English" disabled />
            </Form.Item>
          </Col>
          {/* <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
            <Col></Col>
            <Col>
              <Dropdown overlay={
                <Menu>
                  <Menu.Item key="save" onClick={handleSave}>Save This Page
                  </Menu.Item>
                  <Menu.Item key="view">View This Page</Menu.Item>
                </Menu>
              } trigger={["click"]}>
                <button type="button" className="btn">Action <DownOutlined /></button>
              </Dropdown>
            </Col>
          </Row> */}
        </Row>

        {rows.map((row, rowIndex) => (
          <div
            style={{
              marginBottom: "24px",
              border: "1px dashed #ff4d4f",
              padding: "20px",
              borderRadius: "4px",
              background: "#e5eefc"
            }}
            key={row.id}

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
                      display: 'inline-block',
                    }}
                    readOnly={true}
                  />
                </Col>
                <Col>
                  <Space>
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      onClick={() => {
                        removeRow(row.id);
                      }}
                    />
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
                {row.layout.map((col: any, colIndex) => {
                  const fields: any = [
                    { label: "Title", name: "title", type: "input", disabled: true },
                    { label: "Block", name: "blockId", type: "select", options: blockOptions, disabled: true },
                    { label: "Template", name: "templateId", type: "select", options: tempOptions, disabled: true },
                    { label: "Content Count", name: "contentCount", type: "select", options: [...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 })), disabled: true },
                    { label: "Desktop Width", name: "desktopWidth", type: "select", options: [{ value: "quarter", label: "Quarter" }, { value: "half", label: "Half" }, { value: "3-quarter", label: "3-Quarter" }, { value: "full", label: "Full" }], disabled: true },
                    { label: "Display Logic", name: "displayLogic", type: "select", options: [{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }], disabled: true },
                  ];

                  let fieldsPerRow = col.desktopWidth === "full" ? 3 : 2;
                  let groupedFields = [];
                  for (let i = 0; i < fields.length; i += fieldsPerRow) {
                    groupedFields.push(fields.slice(i, i + fieldsPerRow));
                  }

                  let spanValue =
                    col.desktopWidth === "full" ? 24 :
                      col.desktopWidth === "half" ? 12 :
                        col.desktopWidth === "quarter" ? 8 :
                          col.desktopWidth === "3-quarter" ? 16 : col * 2;

                  return (
                    <Col key={colIndex} span={spanValue}>
                      <div className="border-dashed border-gray-300 rounded-md bg-[#fafafa] p-4">
                        {groupedFields.map((fieldGroup, groupIndex) => (
                          <Row key={groupIndex} gutter={16}>
                            {fieldGroup.map((field: any, fieldIndex: any) => (
                              <Col span={24 / fieldsPerRow} key={fieldIndex}>
                                <Form.Item
                                  label={field.label}
                                  name={["rows", rowIndex, "layout", colIndex, field.name]}
                                  initialValue={editInfo?.[rowIndex]?.layout?.[colIndex]?.[field.name] || ""}
                                >
                                  {field.type === "input" ? (
                                    <Input placeholder={field.placeholder} disabled={field.disabled} />
                                  ) : (
                                    <Select options={field.options} disabled={field.disabled} />
                                  )}
                                </Form.Item>


                              </Col>
                            ))}
                          </Row>
                        ))}


                        <div className="flex justify-center items-center mt-4 space-x-4">
                          {col.displayLogic === 0 ? (
                            <Tooltip title="Click to Manually Add Story" placement="top">
                              <button
                                className="flex items-center gap-2 text-red-600 hover:text-red-700 cursor-pointer font-medium transition-all duration-200"
                                onClick={() => handleStoryOpen(row)}
                              >
                                <MdOutlinePlaylistAddCircle size={28} />
                                <span>Manual Story Add</span>
                              </button>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Automatic Mode Enabled. No Manual Changes Allowed" placement="top">
                              <div className="flex items-center gap-2 text-gray-500 cursor-not-allowed font-medium">
                                <MdOutlinePlaylistAddCheckCircle size={28} />
                                <span>Automatic Story Add</span>
                              </div>
                            </Tooltip>
                          )}
                        </div>
                      </div>

                    </Col>
                  );
                })}
              </Row>
            )}


          </div>
        ))}
        <Row justify="center" style={{ marginTop: "16px", marginBottom: "16px" }}>
          {/* <Dropdown overlay={getDropdownMenu(rows.length)} trigger={["click"]}>
          <Button type="text" icon={<PlusOutlined />}>Add Row</Button>
        </Dropdown> */}
        </Row>
      </Form>
      <Drawer width="80%" onClose={() => setOpenDrawer(false)} open={openDrawer}>
        <Story blockData={selectedRecord} setOpenDrawer={setOpenDrawer} />
      </Drawer>

    </>



  );
};


export default PageStory;