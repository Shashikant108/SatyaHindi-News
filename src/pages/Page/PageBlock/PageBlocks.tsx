import { useState, useEffect, FC } from "react";
import { Input, Select, Button, Row, Col, Space, Dropdown, Menu, Form, Radio, message } from "antd";
import { PlusOutlined, DeleteOutlined, DownOutlined, MinusOutlined } from "@ant-design/icons";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";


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
const { Option } = Select;
const PageBlocks: FC<PageBlockProps> = ({ record, setOpenPageBlocks }) => {
  const [form] = Form.useForm();
  const [formStates, setFormStates] = useState<{ [key: string]: any }>({});
  const [editInfo, setEditInfo] = useState<{ [key: string]: any }>({});
  const [pageId, setPageId] = useState(null);


  const [blockOptions, setBlockOptions] = useState([{ value: 100, label: "No Block Required" }]);
  const [tempOptions, setTempOptions] = useState([]);


  const rowLayouts: { [key: string]: number[] } = {
    "12": [12],
    "6-6": [6, 6],
    "4-8": [4, 8],
    "8-4": [8, 4],
  };


  useEffect(() => {
    if (record) {

      const formattedBlocks = (rows || []).flatMap((row) =>
        row.layout.map((col) => ({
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
        pageNameHindi: record.pageNameHindi || "",
        pageNameEnglish: record.pageNameEnglish || "",
        blocks: formattedBlocks, // Set blocks correctly
      });
  
      setPageId(record.key);
    }
  }, [record, form]);


useEffect(() => {
  if (editInfo?.payload) {
    const blocks = editInfo?.payload?.blocks || [];
    console.log("blocks", blocks);

    const formattedValues = { rows: [] };
    let currentRow = null;

    blocks.forEach((block) => {
      if (block.desktopWidth === "full") {
        formattedValues.rows.push({ layout: [block] });
      } else {
        if (!currentRow || currentRow.layout.length === 2) {
          currentRow = { layout: [] };
          formattedValues.rows.push(currentRow);
        }
        currentRow.layout.push(block);
      }
    });

    form.setFieldsValue(formattedValues);
    setPageId(editInfo.payload.pageId);
  }
}, [editInfo, form]);



  const [rows, setRows] = useState<BlockRow[]>([
    {
      id: `row-${Date.now()}`,
      title: "",
      requireWrapping: false,
      layout: rowLayouts["12"],
      isExpanded: true,
    },
  ]);

  const handleSave = async () => {
  
    try {
      const formValues = form.getFieldsValue(true);
  
      // Extract blocks data from rows correctly
      const formattedBlocks = formValues.rows.flatMap((row) =>
        row.layout.map((block) => ({
          blockId: block.blockId || null,
          templateId: block.templateId || null,
          contentCount: block.contentCount ?? 0,
          displayLogic: block.displayLogic ?? 0,
          isPaged: block.isPaged ?? 0,
          redirect_url: block.redirect_url || "",
          title: block.title || "",
          linkText: block.linkText || "",
          targetWindow: block.targetWindow || "self",
          desktopWidth: block.desktopWidth || "full",
          mobileWidth: block.mobileWidth || "full",
          appWidth: block.appWidth || "full",
        }))
      );
  
      const finalData = {
        pageId: pageId,
        blocks: formattedBlocks.filter((block) => block.blockId), 
      };
  
  
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/block/page-block`,
        init: {
          method: "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(finalData),
        },
      });
  
      if (response) {
        setOpenPageBlocks(false);
        form.resetFields();
        setFormStates({});
        message.success(response.message);
      }
    } catch (error) {
      console.error("Validation Error:", error);
      message.error("Please fill all required fields!");
    }
  };
  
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

  const fetchPageBlocksDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<{ data: any[] }>>({
        input: `/block/page-block-details?pageId=${record.key}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      console.log("response", response);
      if (response && response.status === 1 && response.payload?.blocks) {
        setEditInfo(response);
      form.setFieldValue({})
    
        } else {
          console.error("Blocks is not an array");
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

  const addRow = (layout: string, index: number) => {
    const newRow: BlockRow = {
      id: `row-${Date.now()}`,
      title: "",
      requireWrapping: false,
      layout: rowLayouts[layout],
      isExpanded: true,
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
      {/* <Menu.Item key={"4-4-4"} className="!px-[2px] !py-[2px]">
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
      </Menu.Item> */}
    </Menu>
  );

  return (


    // <div className="bg-white p-4 rounded-md shadow-md">
    //   <Form layout="vertical" form={form}>
    // <Row gutter={16} align="bottom" style={{ marginBottom: "5px" }}>
    //   <Col flex="1">
    //     <Form.Item label="Page Name (In Hindi)" name="pageNameHindi">
    //       <Input placeholder="Testing Page Hindi" disabled />
    //     </Form.Item>
    //   </Col>
    //   <Col flex="1">
    //     <Form.Item label="Page Name (In English)" name="pageNameEnglish">
    //       <Input placeholder="Testing Page English" disabled />
    //     </Form.Item>
    //   </Col>
    //   <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
    //     <Col></Col>
    //     <Col>
    //       <Dropdown overlay={
    //         <Menu>
    //           <Menu.Item key="save" onClick={handleSave}>Save This Page
    //           </Menu.Item>
    //           <Menu.Item key="view">View This Page</Menu.Item>
    //         </Menu>
    //       } trigger={["click"]}>
    //         <button type="button" className="btn">Action <DownOutlined /></button>
    //       </Dropdown>
    //     </Col>
    //   </Row>
    // </Row>

    //   </Form>
    //   {rows.map((row, _) => (
        // 
    //       {row.isExpanded && (
    //         <Row gutter={16}>
    //           {row.layout.map((col, colIndex) => {
    //             const span = col * 2;
    //             const fields = [
    //               { label: "Title", name: "title", type: "input", placeholder: "Enter title (optional)" },
    //               { label: "Block", name: "blockId", type: "select", options: blockOptions },
    //               { label: "Template", name: "templateId", type: "select", options: tempOptions },
    //               { label: "Content Count", name: "contentCount", type: "select", options: [...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 })) },

    //               { label: "Link Text", name: "linkText", type: "input", placeholder: "Enter link text (optional)" },
    //               { label: "Redirect URL", name: "redirect_url", type: "input", placeholder: "Enter redirect URL (optional)" },
    //               { label: "Target Window", name: "targetWindow", type: "select", options: [{ value: "self", label: "Self" }, { value: "new", label: "New" }] },
    //               { label: "Desktop Width", name: "desktopWidth", type: "select", options: [{ value: "quarter", label: "Quarter" }, { value: "half", label: "Half" }, { value: "3-quarter", label: "3-Quarter" }, { value: "full", label: "Full" }] },
    //               { label: "Mobile Width", name: "mobileWidth", type: "input", placeholder: "Full", disabled: true },
    //               { label: "App Width", name: "appWidth", type: "input", placeholder: "Full", disabled: true },

    //               { label: "Display Logic", name: "displayLogic", type: "select", options: [{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }] },

    //               { label: "Is Paged", name: "isPaged", type: "select", options: [{ value: 1, label: "Yes" }, { value: 0, label: "No" }] },
    //             ];

    //             let fieldsPerRow = 1;
    //             if (col === 12) fieldsPerRow = 3;
    //             else if (col === 8 || col === 6 || col === 4) fieldsPerRow = 2;

    //             return (
    //               <Col key={colIndex} span={span}>
    //                 <div
    //                   style={{
    //                     height: "100%",
    //                     border: "1px dashed #d9d9d9",
    //                     borderRadius: "2px",
    //                     display: "flex",
    //                     alignItems: "center",
    //                     justifyContent: "center",
    //                     backgroundColor: "#fafafa",
    //                     padding: "16px",
    //                     width: "100%",
    //                   }}
    //                 >

    //                   {/* <Form
    //                     layout="vertical"
    //                     style={{ width: "100%" }}
    //                     onValuesChange={(changedValues, allValues) => handleFormChange(row.id, colIndex, changedValues, allValues)}
    //                     initialValues={formStates[row.id]?.[colIndex] || {}}  
    //                   > */}

    //                   <Form
    //                     layout="vertical"
    //                     form={form}
    //                     style={{ width: "100%" }}
    //                     onValuesChange={(changedValues, allValues) =>
    //                       handleFormChange(row.id, colIndex, changedValues, allValues)
    //                     }
    //                     initialValues={formStates[row.id]?.[colIndex] || {}}
    //                   >

    //                     {/* {fields
    //                       .reduce((rows, field, index) => {
    //                         if (index % fieldsPerRow === 0) {
    //                           rows.push([]);
    //                         }
    //                         rows[rows.length - 1].push(field);
    //                         return rows;
    //                       }, []) */}
    //                     {fields.reduce<Array<typeof fields>>(  // Another way to type it
    //                       (rows, field, index) => {
    //                         if (index % fieldsPerRow === 0) {
    //                           rows.push([]);
    //                         }
    //                         rows[rows.length - 1].push(field);
    //                         return rows;
    //                       },
    //                       []
    //                     )
    //                       .map((rowFields: any, rowIndex) => (
    //                         <Row gutter={16} key={rowIndex}>
    //                           {rowFields.map((field: any, fieldIndex: any) => (
    //                             <Col span={24 / fieldsPerRow} key={fieldIndex}>
    //                               <Form.Item label={field.label} name={field.name} rules={[{ required: field.type !== "input" }]}>
    //                                 {field.type === "select" ? (
    //                                   <Select placeholder={`Select ${field.label.toLowerCase()}`}>
    //                                     {field.options.map((option: any) => (
    //                                       <Option key={option.value} value={option.value}>
    //                                         {option.label}
    //                                       </Option>
    //                                     ))}
    //                                   </Select>
    //                                 ) : field.type === "radio" ? (
    //                                   <Radio.Group>
    //                                     {field.options.map((option: any) => (
    //                                       <Radio key={option.value} value={option.value}>
    //                                         {option.label}
    //                                       </Radio>
    //                                     ))}
    //                                   </Radio.Group>
    //                                 ) : (
    //                                   <Input placeholder={field.placeholder} disabled={field.disabled} />
    //                                 )}
    //                               </Form.Item>
    //                             </Col>
    //                           ))}
    //                         </Row>
    //                       ))}
    //                   </Form>
    //                 </div>
    //               </Col>
    //             );
    //           })}
    //         </Row>
    //       )}
    //     </div>
    //   ))}
    //   <Row justify="center" style={{ marginTop: "16px", marginBottom: "16px" }}>
    //     <Dropdown overlay={getDropdownMenu(rows.length)} trigger={["click"]}>
    //       <Button type="text" icon={<PlusOutlined />}>Add Row</Button>
    //     </Dropdown>
    //   </Row>

    // </div>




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
      <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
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
      </Row>
    </Row>

  {rows.map((row, rowIndex) => (
    // <div key={row.id} className="border-dashed border-red-500 p-5 rounded-md bg-blue-100 mb-6">
    //   <Row align="middle" style={{ width: "100%" }}>
    //     <Col flex="auto" style={{ marginRight: "16px" }}>
    //       <Form.Item label="Row Title" name={["rows", rowIndex, "title"]}>
    //         <Input placeholder="Enter title of the row (Optional)" bordered={false} />
    //       </Form.Item>
    //     </Col>
    //     <Col>
    //       <Space>
    //         <Button type="text" icon={<DeleteOutlined />} onClick={() => removeRow(row.id)} />
    //         <Button type="text" icon={row.isExpanded ? <MinusOutlined /> : <PlusOutlined />} onClick={() => toggleRow(row.id)} />
    //       </Space>
    //     </Col>
    //   </Row>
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
                    onClick={() => removeRow(row.id)}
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
          {row.layout.map((col, colIndex) => (
            <Col key={colIndex} span={col * 2}>
              <div className="border-dashed border-gray-300 rounded-md bg-gray-100 p-4">
                <Form.Item label="Title" name={["rows", rowIndex, "layout", colIndex, "title"]}>
                  <Input placeholder="Enter title (optional)" />
                </Form.Item>
                <Form.Item label="Block" name={["rows", rowIndex, "layout", colIndex, "blockId"]}>
                  <Select options={blockOptions} placeholder="Select block" />
                </Form.Item>
                <Form.Item label="Template" name={["rows", rowIndex, "layout", colIndex, "templateId"]}>
                  <Select options={tempOptions} placeholder="Select template" />
                </Form.Item>
                <Form.Item label="Content Count" name={["rows", rowIndex, "layout", colIndex, "contentCount"]}>
                  <Select options={[...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 }))} placeholder="Select count" />
                </Form.Item>
                <Form.Item label="Link Text" name={["rows", rowIndex, "layout", colIndex, "linkText"]}>
                  <Input placeholder="Enter link text (optional)" />
                </Form.Item>
                <Form.Item label="Redirect URL" name={["rows", rowIndex, "layout", colIndex, "redirect_url"]}>
                  <Input placeholder="Enter redirect URL (optional)" />
                </Form.Item>
                <Form.Item label="Target Window" name={["rows", rowIndex, "layout", colIndex, "targetWindow"]}>
                  <Select options={[{ value: "self", label: "Self" }, { value: "new", label: "New" }]} placeholder="Select target" />
                </Form.Item>
                <Form.Item label="Desktop Width" name={["rows", rowIndex, "layout", colIndex, "desktopWidth"]}>
                  <Select options={[{ value: "quarter", label: "Quarter" }, { value: "half", label: "Half" }, { value: "3-quarter", label: "3-Quarter" }, { value: "full", label: "Full" }]} placeholder="Select width" />
                </Form.Item>
                <Form.Item label="Mobile Width" name={["rows", rowIndex, "layout", colIndex, "mobileWidth"]}>
                  <Input placeholder="Full" disabled />
                </Form.Item>
                <Form.Item label="App Width" name={["rows", rowIndex, "layout", colIndex, "appWidth"]}>
                  <Input placeholder="Full" disabled />
                </Form.Item>
                <Form.Item label="Display Logic" name={["rows", rowIndex, "layout", colIndex, "displayLogic"]}>
                  <Select options={[{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }]} placeholder="Select logic" />
                </Form.Item>
                <Form.Item label="Is Paged" name={["rows", rowIndex, "layout", colIndex, "isPaged"]}>
                  <Select options={[{ value: 1, label: "Yes" }, { value: 0, label: "No" }]} placeholder="Select paging option" />
                </Form.Item>
              </div>
            </Col>
          ))}
        </Row>
      )}
    </div>
  ))}

  <Row justify="center" style={{ marginTop: "16px", marginBottom: "16px" }}>
    <Dropdown overlay={getDropdownMenu(rows.length)} trigger={["click"]}>
      <Button type="text" icon={<PlusOutlined />}>Add Row</Button>
    </Dropdown>
  </Row>
</Form>



  );
};


export default PageBlocks;