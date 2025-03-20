
// import { useState, useEffect, FC } from "react";
// import { Input, Select, Button, Row, Col, Space, Dropdown, Menu, Form, message } from "antd";
// import { PlusOutlined, DeleteOutlined, DownOutlined, MinusOutlined } from "@ant-design/icons";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// interface BlockRow {
//   isExpanded: any;
//   id: string;
//   title: string;
//   requireWrapping: boolean;
//   layout: number[];
// }
// interface PageBlockProps {
//   record: any | null;
//   setOpenPageBlocks: any
//   fetchPages: any
// }
// const PageBlocks: FC<PageBlockProps> = ({ record, setOpenPageBlocks, fetchPages }) => {
//   const [form] = Form.useForm();
//   const [editInfo, setEditInfo] = useState<{ [key: string]: any }>({});
//   const [pageId, setPageId] = useState(null);
//   const [blockOptions, setBlockOptions] = useState([{ value: 100, label: "No Block Required" }]);
//   const [tempOptions, setTempOptions] = useState([]);

//   console.log("editInfo", editInfo)

//   const rowLayouts: { [key: string]: number[] } = {
//     "12": [12],
//     "6-6": [6, 6],
//     "4-8": [4, 8],
//     "8-4": [8, 4],
//   };


//   const [rows, setRows] = useState<BlockRow[]>([
//     {
//       id: `row-${Date.now()}`,
//       title: "",
//       requireWrapping: false,
//       layout: rowLayouts["12"],
//       isExpanded: true,
//     },
//   ]);



//   const fetchPageBlocksDetails = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<{ data: any[] }>>({
//         input: `/block/page-block-details?pageId=${record.key}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload?.blocks) {
//         setEditInfo(response);

//       } else {
//         console.error("Blocks is not an array");
//       }


//     } catch (error) {
//       console.error("Error fetching active blocks:", error);
//     }
//   };

//   useEffect(() => {
//     fetchPageBlocksDetails();
//   }, [record, form]);


//   useEffect(() => {
//     if (record) {

//       const formattedBlocks = (rows || []).flatMap((row) =>
//         row.layout.map((col: any) => ({
//           blockId: col.blockId || null,
//           templateId: col.templateId || null,
//           contentCount: col.contentCount || null,
//           displayLogic: col.displayLogic || null,
//           isPaged: col.isPaged || null,
//           redirect_url: col.redirect_url || "",
//           title: col.title || "",
//           linkText: col.linkText || "",
//           targetWindow: col.targetWindow || "",
//           desktopWidth: col.desktopWidth || "",
//           mobileWidth: col.mobileWidth || "",
//           appWidth: col.appWidth || "",
//         }))
//       );

//       form.setFieldsValue({
//         pageNameHindi: record.pageNameHindi || "",
//         pageNameEnglish: record.pageNameEnglish || "",
//         blocks: formattedBlocks,
//       });

//       setPageId(record.key);
//     }
//   }, [record, form]);
//   useEffect(() => {
//     if (editInfo?.payload) {
//       const blocks = editInfo.payload.blocks || [];
//       const formattedValues: any = { rows: [] };

//       let currentRow: any = null;

//       blocks.forEach((block: any, index: any) => {
//         let titleCount = 0;

//         if (block.desktopWidth === "full") {
//           titleCount = 1;
//           formattedValues.rows.push({
//             id: `row-${block.blockId || index}`,
//             layout: [block],
//             isExpanded: false,
//             titleCount,
//             titles: [block.title || ""],  // Ensure titles is always an array
//           });
//           currentRow = null;
//         } else if (block.desktopWidth === "half") {
//           if (!currentRow || currentRow.totalSpan >= 12) {
//             currentRow = {
//               id: `row-${block.blockId || index}`,
//               layout: [],
//               totalSpan: 0,
//               isExpanded: false,
//               titleCount: 2,
//               titles: [],
//             };
//             formattedValues.rows.push(currentRow);
//           }
//           currentRow.layout.push(block);
//           currentRow.totalSpan += 6;
//           currentRow.titles.push(block.title || "");
//         } else if (["quarter", "3-quarter"].includes(block.desktopWidth)) {
//           let blockSpan = block.desktopWidth === "quarter" ? 4 : 8;
//           if (!currentRow || currentRow.totalSpan + blockSpan > 12) {
//             currentRow = {
//               id: `row-${block.blockId || index}`,
//               layout: [],
//               totalSpan: 0,
//               isExpanded: false,
//               titleCount: 2,
//               titles: [],
//             };
//             formattedValues.rows.push(currentRow);
//           }
//           currentRow.layout.push(block);
//           currentRow.totalSpan += blockSpan;
//           currentRow.titles.push(block.title || "");

//           if (currentRow.totalSpan === 12) {
//             currentRow = null;
//           }
//         }
//       });

//       form.setFieldsValue(formattedValues);
//       setRows(formattedValues.rows);
//       setPageId(editInfo.payload.pageId);
//     }
//   }, [editInfo, form]);



//   const handleSave = async () => {
//     try {
//       const formValues = form.getFieldsValue(true);
//       const formattedBlocks = formValues.rows.flatMap((row: any) =>
//         row.layout.map((block: any) => ({
//           blockId: block.blockId || null,
//           templateId: block.templateId || null,
//           contentCount: block.contentCount ?? 0,
//           displayLogic: block.displayLogic ?? 0,
//           isPaged: block.isPaged ?? 0,
//           redirect_url: block.redirect_url || "",
//           title: block.title || "",
//           linkText: block.linkText || "",
//           targetWindow: block.targetWindow || "self",
//           desktopWidth: block.desktopWidth || "full",
//           mobileWidth: block.mobileWidth || "full",
//           appWidth: block.appWidth || "full",
//         }))
//       );

//       const finalData = {
//         pageId: pageId,
//         blocks: formattedBlocks.filter((block: any) => block.blockId),
//       };

//       const isEditMode = editInfo.payload && Array.isArray(editInfo.payload.blocks) && editInfo.payload.blocks.length > 0;
//       const response = await featuredFetch<ApiResult<{ message: string }>>({
//         input: isEditMode ? `/block/page-block-update` : `/block/page-block`,
//         init: {
//           method: isEditMode ? "PUT" : "POST",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//           body: JSON.stringify(finalData),
//         },
//       });

//       if (response) {
//         setOpenPageBlocks(false);
//         form.resetFields();
//         message.success(response.message);
//         setEditInfo({})
//         fetchPages();
//       }
//     } catch (error) {
//       console.error("Validation Error:", error);
//       message.error("Please fill all required fields!");
//     }
//   };

//   const fetchActiveBlocks = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<{ data: any[] }>>({
//         input: `/block/active-list`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         if (response.status === 1 && Array.isArray(response.payload)) {
//           setBlockOptions([
//             { value: 100, label: "No Block Required" },
//             ...response.payload.map((block: any) => ({
//               value: block.uniqueId,
//               label: block.blockName,
//             })),
//           ]);
//         }
//       } else {
//         console.error("Failed to fetch active blocks");
//       }
//     } catch (error) {
//       console.error("Error fetching active blocks:", error);
//     }
//   };

//   const fetchTemplate = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<{ data: any[] }>>({
//         input: `templates/list`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload?.data) {
//         setTempOptions(
//           response.payload.data.map((temp: any) => ({
//             value: temp.ID,
//             label: temp.nameLng || temp.name,
//           }))
//         );
//       } else {
//         console.error("Failed to fetch active blocks");
//       }
//     } catch (error) {
//       console.error("Error fetching active blocks:", error);
//     }
//   };


//   useEffect(() => {
//     fetchActiveBlocks();
//     fetchTemplate();
//     fetchPageBlocksDetails();
//   }, [record]);

//   const toggleRow = (rowId: string) => {

//     setRows(rows.map(row =>
//       row.id === rowId
//         ? { ...row, isExpanded: !row.isExpanded }
//         : row
//     ));
//   };
//   const addRow = (layout: string, index: number) => {
//     const newRow: BlockRow = {
//       id: `row-${Date.now()}`,
//       title: "",
//       requireWrapping: false,
//       layout: rowLayouts[layout],
//       isExpanded: true,
//     };

//     const updatedRows = [
//       ...rows.slice(0, index + 1),
//       newRow,
//       ...rows.slice(index + 1),
//     ];

//     setRows(updatedRows);
//   };
//   const removeRow = (rowId: string) => {
//     setRows(rows.filter((row) => row.id !== rowId));
//   };

//   const getDropdownMenu = (index: number) => (
//     <Menu onClick={({ key }) => addRow(key as string, index)}>
//       <Menu.Item key={"12"} className="!px-[2px] !py-[2px]">
//         <div className="w-full flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-3 py-[1px] w-[100%]">12</span>
//         </div>
//       </Menu.Item>
//       <Menu.Item key={"6-6"} className="!px-[2px] !py-[2px]">
//         <div className="flex justify-center text-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-3 py-[1px] w-[50%] border-r border-dashed border-zinc-500">
//             6
//           </span>
//           <span className="px-3 py-[1px] w-[50%]">6</span>
//         </div>
//       </Menu.Item>
//       <Menu.Item key={"8-4"} className="!px-[2px] !py-[2px]">
//         <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-4 py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             8
//           </span>
//           <span className="px-1 py-[1px] flex-1">4</span>
//         </div>
//       </Menu.Item>
//       <Menu.Item key={"4-8"} className="!px-[2px] !py-[2px]">
//         <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-1 py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             4
//           </span>
//           <span className="px-4 py-[1px] flex-1">8</span>
//         </div>
//       </Menu.Item>
//       {/* <Menu.Item key={"4-4-4"} className="!px-[2px] !py-[2px]">
//         <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             4
//           </span>
//           <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             4
//           </span>
//           <span className="px-[10px] py-[1px] flex-1">4</span>
//         </div>
//       </Menu.Item>
//       <Menu.Item key={"3-3-3-3"} className="!px-[2px] !py-[2px]">
//         <div className="flex text-center justify-center border text-xs border-dashed rounded-[5px] border-zinc-500">
//           <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             3
//           </span>
//           <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             3
//           </span>
//           <span className="px-[10px] py-[1px] flex-1 border-r border-dashed border-zinc-500">
//             3
//           </span>
//           <span className="px-[10px] py-[1px] flex-1">3</span>
//         </div>
//       </Menu.Item> */}
//     </Menu>
//   );



//   const handleDragEnd = (result: any) => {
//     if (!result.destination) return;
//     const newRows = Array.from(rows);
//     const [movedItem] = newRows.splice(result.source.index, 1);
//     newRows.splice(result.destination.index, 0, movedItem);
//     setRows(newRows);
//     form.setFieldsValue({ rows: newRows });
//   };


//   return (
//     <Form layout="vertical" form={form}>
//       <Row gutter={16} align="bottom" style={{ marginBottom: "5px" }}>
//         <Col flex="1">
//           <Form.Item label="Page Name (In Hindi)" name="pageNameHindi">
//             <Input placeholder="Testing Page Hindi" disabled />
//           </Form.Item>
//         </Col>
//         <Col flex="1">
//           <Form.Item label="Page Name (In English)" name="pageNameEnglish">
//             <Input placeholder="Testing Page English" disabled />
//           </Form.Item>
//         </Col>
//         <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
//           <Col></Col>
//           <Col>
//             <Dropdown overlay={
//               <Menu>
//                 <Menu.Item key="save" onClick={handleSave}>Save This Page
//                 </Menu.Item>
//                 <Menu.Item key="view">View This Page</Menu.Item>
//               </Menu>
//             } trigger={["click"]}>
//               <button type="button" className="btn">Action <DownOutlined /></button>
//             </Dropdown>
//           </Col>
//         </Row>
//       </Row>
//       <DragDropContext onDragEnd={handleDragEnd}>
//         <Droppable droppableId="rows">
//           {(provided) => (
//             <div {...provided.droppableProps} ref={provided.innerRef}>
//               {rows.map((row: any, rowIndex) => (
//                 <Draggable key={row.id} draggableId={row.id} index={rowIndex}>
//                   {(provided) => (
//                     <div
//                       ref={provided.innerRef}
//                       {...provided.draggableProps}
//                       {...provided.dragHandleProps}
//                       style={{
//                         marginBottom: "24px",
//                         border: "1px dashed #ff4d4f",
//                         padding: "5px 20px 20px 20px", // Top-Bottom: 15px, Left-Right: 20px,
//                         borderRadius: "4px",
//                         background: "#e5eefc",
//                         ...provided.draggableProps.style,
//                       }}



//                     >
//                       <div
//                         style={{
//                           marginBottom: "16px",
//                           paddingBottom: "16px",
//                         }}
//                       >
//                         <Col className="flex justify-center">
//                           <Space>
//                             <Button
//                               type="text"
//                               icon={<DeleteOutlined />}
//                               onClick={() => removeRow(row.id)}
//                             />
//                             <Button
//                               type="text"
//                               icon={row.isExpanded ? <MinusOutlined /> : <PlusOutlined />}
//                               onClick={() => toggleRow(row.id)}
//                             />
//                           </Space>
//                         </Col>

//                         <Row align="middle" style={{ width: "100%" }}>


//                           <Col flex="auto" style={{ marginRight: "16px", display: "flex", gap: "16px" }}>

//                             {(row.titles || []).map((title: any, index: any) => {
//                               let width = "50%";

//                               if (row.titleCount === 1 && row.layout[0]?.desktopWidth === "full") {
//                                 width = "50%";
//                               } else if (row.titleCount === 2) {
//                                 const layoutWidths = row.layout.map((block: any) => block.desktopWidth);
//                                 console.log("layoutWidths", layoutWidths);
//                                 if (layoutWidths.includes("half")) {
//                                   width = "50%";
//                                 } else if (layoutWidths.includes("3-quarter") || layoutWidths.includes("quarter")) {
//                                   width = index === 0 ? "70%" : "30%";
//                                 }
//                               }

//                               return (
//                                 <Input
//                                   key={index}
//                                   placeholder={`Enter title ${row.titleCount > 1 ? index + 1 : ""} (Optional)`}
//                                   bordered={false}
//                                   style={{
//                                     paddingLeft: 0,
//                                     borderRadius: 0,
//                                     borderBottom: "1.5px solid #ff4d4f",
//                                     width: width,
//                                     display: "inline-block",
//                                   }}
//                                   readOnly={true}
//                                   value={title || ""}
//                                 />
//                               );
//                             })}
//                           </Col>


//                         </Row>
//                       </div>
//                       {row.isExpanded && (
//                         <Row gutter={16}>
//                           {row.layout.map((col: any, colIndex: any) => {
//                             let fields: any = [
//                               { label: "Title", name: "title", type: "input" },
//                               { label: "Block", name: "blockId", type: "select", options: blockOptions },
//                               { label: "Template", name: "templateId", type: "select", options: tempOptions },
//                               { label: "Content Count", name: "contentCount", type: "select", options: [...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 })) },
//                               { label: "Link Text", name: "linkText", type: "input" },
//                               { label: "Redirect URL", name: "redirect_url", type: "input" },
//                               { label: "Target Window", name: "targetWindow", type: "select", options: [{ value: "_self", label: "Self" }, { value: "_blank", label: "New" }] },
//                               { label: "Desktop Width", name: "desktopWidth", type: "select", options: [{ value: "quarter", label: "Quarter" }, { value: "half", label: "Half" }, { value: "3-quarter", label: "3-Quarter" }, { value: "full", label: "Full" }], disabled: true, },
//                               { label: "Mobile Width", name: "mobileWidth", type: "input", disabled: true, placeholder: "Full" },
//                               { label: "App Width", name: "appWidth", type: "input", disabled: true, placeholder: "Full" },
//                               { label: "Display Logic", name: "displayLogic", type: "select", options: [{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }] },
//                               { label: "Is Paged", name: "isPaged", type: "select", options: [{ value: 1, label: "Yes" }, { value: 0, label: "No" }] }
//                             ];

//                             let fieldsPerRow = 2;
//                             if (col.desktopWidth === "full" || col === 12) {
//                               fieldsPerRow = 3;
//                             } else if (col.desktopWidth === "quarter" || col.desktopWidth === "3-quarter") {
//                               fieldsPerRow = 2;
//                             }

//                             let groupedFields = [];
//                             for (let i = 0; i < fields.length; i += fieldsPerRow) {
//                               groupedFields.push(fields.slice(i, i + fieldsPerRow));
//                             }

//                             let spanValue;
//                             if (col.desktopWidth === "full") {
//                               spanValue = 24;
//                             } else if (col.desktopWidth === "half") {
//                               spanValue = 12;
//                             } else if (col.desktopWidth === "quarter") {
//                               spanValue = 8;
//                             } else if (col.desktopWidth === "3-quarter") {
//                               spanValue = 16;
//                             } else {
//                               spanValue = col * 2;
//                             }

//                             return (
//                               <Col key={colIndex} span={spanValue}>
//                                 <div className="border-dashed border-gray-300 rounded-md bg-[#fafafa] p-4">
//                                   {groupedFields.map((fieldGroup, groupIndex) => (
//                                     <Row key={groupIndex} gutter={16}>
//                                       {fieldGroup.map((field: any, fieldIndex: any) => (
//                                         <Col span={24 / fieldsPerRow} key={fieldIndex}>
//                                           <Form.Item
//                                             label={field.label}
//                                             name={["rows", rowIndex, "layout", colIndex, field.name]}
//                                             initialValue={editInfo?.[rowIndex]?.layout?.[colIndex]?.[field.name] || ""}
//                                           >
//                                             {field.type === "input" ? (
//                                               <Input placeholder={field.placeholder} disabled={field.disabled} />
//                                             ) : (
//                                               <Select options={field.options}  />
//                                             )}
//                                           </Form.Item>
//                                         </Col>
//                                       ))}
//                                     </Row>
//                                   ))}
//                                 </div>
//                               </Col>
//                             );



//                           })}
//                         </Row>
//                       )}


//                     </div>
//                   )}
//                 </Draggable>
//               ))}
//               {provided.placeholder}
//             </div>
//           )}
//         </Droppable>
//       </DragDropContext>

//       <Row justify="center" style={{ marginTop: "16px", marginBottom: "16px" }}>
//         <Dropdown overlay={getDropdownMenu(rows.length)} trigger={["click"]}>
//           <Button type="text" icon={<PlusOutlined />}>Add Row</Button>
//         </Dropdown>
//       </Row>
//     </Form>



//   );
// };


// export default PageBlocks;



import { useState, useEffect, FC } from "react";
import { Input, Select, Button, Row, Col, Space, Dropdown, Menu, Form, message } from "antd";
import { PlusOutlined, DeleteOutlined, DownOutlined, MinusOutlined } from "@ant-design/icons";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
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
  fetchPages: any
}
const PageBlocks: FC<PageBlockProps> = ({ record, setOpenPageBlocks, fetchPages }) => {
  const [form] = Form.useForm();
  const [editInfo, setEditInfo] = useState<{ [key: string]: any }>({});
  const [pageId, setPageId] = useState(null);
  const [blockOptions, setBlockOptions] = useState([{ value: 100, label: "No Block Required" }]);
  const [tempOptions, setTempOptions] = useState([]);

  console.log("editInfo", editInfo)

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
  }, [record, form]);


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
        pageNameHindi: record.pageNameHindi || "",
        pageNameEnglish: record.pageNameEnglish || "",
        blocks: formattedBlocks,
      });

      setPageId(record.key);
    }
  }, [record, form]);
  useEffect(() => {
    if (editInfo?.payload) {
      const blocks = editInfo.payload.blocks || [];
      const formattedValues: any = { rows: [] };

      let currentRow: any = null;

      blocks.forEach((block: any, index: any) => {
        let titleCount = 0;

        if (block.desktopWidth === "full") {
          titleCount = 1;
          formattedValues.rows.push({
            id: `row-${block.blockId || index}`,
            layout: [block],
            isExpanded: false,
            titleCount,
            titles: [block.title || ""],  // Ensure titles is always an array
          });
          currentRow = null;
        } else if (block.desktopWidth === "half") {
          if (!currentRow || currentRow.totalSpan >= 12) {
            currentRow = {
              id: `row-${block.blockId || index}`,
              layout: [],
              totalSpan: 0,
              isExpanded: false,
              titleCount: 2,
              titles: [],
            };
            formattedValues.rows.push(currentRow);
          }
          currentRow.layout.push(block);
          currentRow.totalSpan += 6;
          currentRow.titles.push(block.title || "");
        } else if (["quarter", "3-quarter"].includes(block.desktopWidth)) {
          let blockSpan = block.desktopWidth === "quarter" ? 4 : 8;
          if (!currentRow || currentRow.totalSpan + blockSpan > 12) {
            currentRow = {
              id: `row-${block.blockId || index}`,
              layout: [],
              totalSpan: 0,
              isExpanded: false,
              titleCount: 2,
              titles: [],
            };
            formattedValues.rows.push(currentRow);
          }
          currentRow.layout.push(block);
          currentRow.totalSpan += blockSpan;
          currentRow.titles.push(block.title || "");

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



  const handleSave = async () => {
    try {
      const formValues = form.getFieldsValue(true);
      const formattedBlocks = formValues.rows.flatMap((row: any) =>
        row.layout.map((block: any) => ({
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
        blocks: formattedBlocks.filter((block: any) => block.blockId),
      };

      const isEditMode = editInfo.payload && Array.isArray(editInfo.payload.blocks) && editInfo.payload.blocks.length > 0;
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: isEditMode ? `/block/page-block-update` : `/block/page-block`,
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

      if (response) {
        setOpenPageBlocks(false);
        form.resetFields();
        message.success(response.message);
        setEditInfo({})
        fetchPages();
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



  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const newRows = Array.from(rows);
    const [movedItem] = newRows.splice(result.source.index, 1);
    newRows.splice(result.destination.index, 0, movedItem);
    setRows(newRows);
    form.setFieldsValue({ rows: newRows });
  };


  return (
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
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="rows">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef}>
              {rows.map((row: any, rowIndex) => (
                <Draggable key={row.id} draggableId={row.id} index={rowIndex}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={{
                        marginBottom: "24px",
                        border: "1px dashed #ff4d4f",
                        padding: "5px 20px 20px 20px", // Top-Bottom: 15px, Left-Right: 20px,
                        borderRadius: "4px",
                        background: "#e5eefc",
                        ...provided.draggableProps.style,
                      }}



                    >
                      <div
                        style={{
                          marginBottom: "16px",
                          paddingBottom: "16px",
                        }}
                      >
                        <Col className="flex justify-center">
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

                        <Row align="middle" style={{ width: "100%" }}>


                          <Col flex="auto" style={{ marginRight: "16px", display: "flex", gap: "16px" }}>

                            {(row.titles || []).map((title: any, index: any) => {
                              let width = "50%";

                              if (row.titleCount === 1 && row.layout[0]?.desktopWidth === "full") {
                                width = "50%";
                              } else if (row.titleCount === 2) {
                                const layoutWidths = row.layout.map((block: any) => block.desktopWidth);
                                console.log("layoutWidths", layoutWidths);
                                if (layoutWidths.includes("half")) {
                                  width = "50%";
                                } else if (layoutWidths.includes("3-quarter") || layoutWidths.includes("quarter")) {
                                  width = index === 0 ? "70%" : "30%";
                                }
                              }

                              return (
                                <Input
                                  key={index}
                                  placeholder={`Enter title ${row.titleCount > 1 ? index + 1 : ""} (Optional)`}
                                  bordered={false}
                                  style={{
                                    paddingLeft: 0,
                                    borderRadius: 0,
                                    borderBottom: "1.5px solid #ff4d4f",
                                    width: width,
                                    display: "inline-block",
                                  }}
                                  readOnly={true}
                                  value={title || ""}
                                />
                              );
                            })}
                          </Col>


                        </Row>
                      </div>
                      {row.isExpanded && (
                        // <Row gutter={16}>
                        //   {row.layout.map((col: any, colIndex: any) => {
                        //     let fields: any = [
                        //       { label: "Title", name: "title", type: "input" },
                        //       { label: "Block", name: "blockId", type: "select", options: blockOptions },
                        //       { label: "Template", name: "templateId", type: "select", options: tempOptions },
                        //       { label: "Content Count", name: "contentCount", type: "select", options: [...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 })) },
                        //       { label: "Link Text", name: "linkText", type: "input" },
                        //       { label: "Redirect URL", name: "redirect_url", type: "input" },
                        //       { label: "Target Window", name: "targetWindow", type: "select", options: [{ value: "_self", label: "Self" }, { value: "_blank", label: "New" }] },
                        //       { label: "Desktop Width", name: "desktopWidth", type: "select", options: [{ value: "quarter", label: "Quarter" }, { value: "half", label: "Half" }, { value: "3-quarter", label: "3-Quarter" }, { value: "full", label: "Full" }], disabled: true, },
                        //       { label: "Mobile Width", name: "mobileWidth", type: "input", disabled: true, placeholder: "Full" },
                        //       { label: "App Width", name: "appWidth", type: "input", disabled: true, placeholder: "Full" },
                        //       { label: "Display Logic", name: "displayLogic", type: "select", options: [{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }] },
                        //       { label: "Is Paged", name: "isPaged", type: "select", options: [{ value: 1, label: "Yes" }, { value: 0, label: "No" }] }
                        //     ];

                        //     let fieldsPerRow = 2;
                        //     if (col.desktopWidth === "full" || col === 12) {
                        //       fieldsPerRow = 3;
                        //     } else if (col.desktopWidth === "quarter" || col.desktopWidth === "3-quarter") {
                        //       fieldsPerRow = 2;
                        //     }

                        //     let groupedFields = [];
                        //     for (let i = 0; i < fields.length; i += fieldsPerRow) {
                        //       groupedFields.push(fields.slice(i, i + fieldsPerRow));
                        //     }

                        //     let spanValue;
                        //     if (col.desktopWidth === "full") {
                        //       spanValue = 24;
                        //     } else if (col.desktopWidth === "half") {
                        //       spanValue = 12;
                        //     } else if (col.desktopWidth === "quarter") {
                        //       spanValue = 8;
                        //     } else if (col.desktopWidth === "3-quarter") {
                        //       spanValue = 16;
                        //     } else {
                        //       spanValue = col * 2;
                        //     }

                        //     return (
                        //       <Col key={colIndex} span={spanValue}>
                        //         <div className="border-dashed border-gray-300 rounded-md bg-[#fafafa] p-4">
                        //           {groupedFields.map((fieldGroup, groupIndex) => (
                        //             <Row key={groupIndex} gutter={16}>
                        //               {fieldGroup.map((field: any, fieldIndex: any) => (
                        //                 <Col span={24 / fieldsPerRow} key={fieldIndex}>
                        //                   <Form.Item
                        //                     label={field.label}
                        //                     name={["rows", rowIndex, "layout", colIndex, field.name]}
                        //                     initialValue={editInfo?.[rowIndex]?.layout?.[colIndex]?.[field.name] || ""}
                        //                   >
                        //                     {field.type === "input" ? (
                        //                       <Input placeholder={field.placeholder} disabled={field.disabled} />
                        //                     ) : (
                        //                       <Select options={field.options}  />
                        //                     )}
                        //                   </Form.Item>
                        //                 </Col>
                        //               ))}
                        //             </Row>
                        //           ))}
                        //         </div>
                        //       </Col>
                        //     );



                        //   })}
                        // </Row>


                        // <Row gutter={16}>
                        //   {row.layout.map((col: any, colIndex: any) => {
                        //     let fields: any = [
                        //       { label: "Title", name: "title", type: "input" },
                        //       { label: "Block", name: "blockId", type: "select", options: blockOptions },
                        //       { label: "Template", name: "templateId", type: "select", options: tempOptions },
                        //       { label: "Content Count", name: "contentCount", type: "select", options: [...Array(100)].map((_, i) => ({ value: i + 1, label: i + 1 })) },
                        //       { label: "Link Text", name: "linkText", type: "input" },
                        //       { label: "Redirect URL", name: "redirect_url", type: "input" },
                        //       { label: "Target Window", name: "targetWindow", type: "select", options: [{ value: "_self", label: "Self" }, { value: "_blank", label: "New" }] },
                        //       {
                        //         label: "Desktop Width",
                        //         name: "desktopWidth",
                        //         type: "select",
                        //         options: [
                        //           { value: "quarter", label: "Quarter" },
                        //           { value: "half", label: "Half" },
                        //           { value: "3-quarter", label: "3-Quarter" },
                        //           { value: "full", label: "Full" }
                        //         ],
                        //         initialValue:
                        //           col.desktopWidth === "full" || col === 12
                        //             ? "full"
                        //             : col.desktopWidth === "half" || col === 6
                        //               ? "half"
                        //               : col.desktopWidth === "quarter" || col === 4
                        //                 ? "quarter"
                        //                 : "3-quarter",
                        //         disabled: true,
                        //       },
                        //       { label: "Mobile Width", name: "mobileWidth", type: "input", disabled: true, placeholder: "Full" },
                        //       { label: "App Width", name: "appWidth", type: "input", disabled: true, placeholder: "Full" },
                        //       { label: "Display Logic", name: "displayLogic", type: "select", options: [{ value: 1, label: "Automatic" }, { value: 0, label: "Manual" }] },
                        //       { label: "Is Paged", name: "isPaged", type: "select", options: [{ value: 1, label: "Yes" }, { value: 0, label: "No" }] }
                        //     ];

                        //     let fieldsPerRow = 2;
                        //     if (col.desktopWidth === "full" || col === 12) {
                        //       fieldsPerRow = 3;
                        //     } else if (col.desktopWidth === "quarter" || col.desktopWidth === "3-quarter") {
                        //       fieldsPerRow = 2;
                        //     }

                        //     let groupedFields = [];
                        //     for (let i = 0; i < fields.length; i += fieldsPerRow) {
                        //       groupedFields.push(fields.slice(i, i + fieldsPerRow));
                        //     }

                        //     let spanValue;
                        //     if (col.desktopWidth === "full") {
                        //       spanValue = 24;
                        //     } else if (col.desktopWidth === "half") {
                        //       spanValue = 12;
                        //     } else if (col.desktopWidth === "quarter") {
                        //       spanValue = 8;
                        //     } else if (col.desktopWidth === "3-quarter") {
                        //       spanValue = 16;
                        //     } else {
                        //       spanValue = col * 2;
                        //     }

                        //     return (
                        //       <Col key={colIndex} span={spanValue}>
                        //         <div className="border-dashed border-gray-300 rounded-md bg-[#fafafa] p-4">
                        //           {groupedFields.map((fieldGroup, groupIndex) => (
                        //             <Row key={groupIndex} gutter={16}>
                        //               {fieldGroup.map((field: any, fieldIndex: any) => (
                        //                 <Col span={24 / fieldsPerRow} key={fieldIndex}>
                        //                   <Form.Item
                        //                     label={field.label}
                        //                     name={["rows", rowIndex, "layout", colIndex, field.name]}
                        //                     initialValue={editInfo?.[rowIndex]?.layout?.[colIndex]?.[field.name] || field.initialValue || ""}
                        //                   >
                        //                     {field.type === "input" ? (
                        //                       <Input placeholder={field.placeholder} disabled={field.disabled} />
                        //                     ) : (
                        //                       <Select options={field.options} disabled={field.disabled} />
                        //                     )}
                        //                   </Form.Item>
                        //                 </Col>
                        //               ))}
                        //             </Row>
                        //           ))}
                        //         </div>
                        //       </Col>
                        //     );
                        //   })}
                        // </Row>

                        <Row gutter={16}>
                          {row.layout.map((col: any, colIndex: any) => {
                            let fields: any = [
                              { label: "Title", name: "title", type: "input" },
                              {
                                label: "Block",
                                name: "blockId",
                                type: "select",
                                options: blockOptions,
                                showSearch: true,
                              },
                              {
                                label: "Template",
                                name: "templateId",
                                type: "select",
                                options: tempOptions,
                                showSearch: true,
                              },
                              {
                                label: "Content Count",
                                name: "contentCount",
                                type: "select",
                                options: [...Array(100)].map((_, i) => ({ value: i + 1, label: String(i + 1) })), 
                                showSearch: true, 
                                filterOption: (input: string, option?: any) =>
                                  option?.value.toString().includes(input)
                              },
                              { label: "Link Text", name: "linkText", type: "input" },
                              { label: "Redirect URL", name: "redirect_url", type: "input" },
                              {
                                label: "Target Window",
                                name: "targetWindow",
                                type: "select",
                                options: [
                                  { value: "_self", label: "Self" },
                                  { value: "_blank", label: "New" },
                                ],
                              },
                              {
                                label: "Desktop Width",
                                name: "desktopWidth",
                                type: "select",
                                options: [
                                  { value: "quarter", label: "Quarter" },
                                  { value: "half", label: "Half" },
                                  { value: "3-quarter", label: "3-Quarter" },
                                  { value: "full", label: "Full" },
                                ],
                                initialValue:
                                  col.desktopWidth === "full" || col === 12
                                    ? "full"
                                    : col.desktopWidth === "half" || col === 6
                                      ? "half"
                                      : col.desktopWidth === "quarter" || col === 4
                                        ? "quarter"
                                        : "3-quarter",
                                disabled: true,
                              },
                              {
                                label: "Mobile Width",
                                name: "mobileWidth",
                                type: "input",
                                disabled: true,
                                placeholder: "Full",
                              },
                              {
                                label: "App Width",
                                name: "appWidth",
                                type: "input",
                                disabled: true,
                                placeholder: "Full",
                              },
                              {
                                label: "Display Logic",
                                name: "displayLogic",
                                type: "select",
                                options: [
                                  { value: 1, label: "Automatic" },
                                  { value: 0, label: "Manual" },
                                ],
                              },
                              {
                                label: "Is Paged",
                                name: "isPaged",
                                type: "select",
                                options: [
                                  { value: 1, label: "Yes" },
                                  { value: 0, label: "No" },
                                ],
                              },
                            ];

                            let fieldsPerRow = 2;
                            if (col.desktopWidth === "full" || col === 12) {
                              fieldsPerRow = 3;
                            } else if (col.desktopWidth === "quarter" || col.desktopWidth === "3-quarter") {
                              fieldsPerRow = 2;
                            }

                            let groupedFields = [];
                            for (let i = 0; i < fields.length; i += fieldsPerRow) {
                              groupedFields.push(fields.slice(i, i + fieldsPerRow));
                            }

                            let spanValue;
                            if (col.desktopWidth === "full") {
                              spanValue = 24;
                            } else if (col.desktopWidth === "half") {
                              spanValue = 12;
                            } else if (col.desktopWidth === "quarter") {
                              spanValue = 8;
                            } else if (col.desktopWidth === "3-quarter") {
                              spanValue = 16;
                            } else {
                              spanValue = col * 2;
                            }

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
                                            initialValue={
                                              editInfo?.[rowIndex]?.layout?.[colIndex]?.[field.name] ||
                                              field.initialValue ||
                                              ""
                                            }
                                          >
                                            {field.type === "input" ? (
                                              <Input placeholder={field.placeholder} disabled={field.disabled} />
                                            ) : (
                                              <Select
                                                options={field.options}
                                                disabled={field.disabled}
                                                showSearch={field.showSearch || false}
                                                filterOption={(input, option) =>
                                                  option?.label?.toLowerCase().includes(input.toLowerCase())
                                                }
                                              />
                                            )}
                                          </Form.Item>
                                        </Col>
                                      ))}
                                    </Row>
                                  ))}
                                </div>
                              </Col>
                            );
                          })}
                        </Row>


                      )}


                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <Row justify="center" style={{ marginTop: "16px", marginBottom: "16px" }}>
        <Dropdown overlay={getDropdownMenu(rows.length)} trigger={["click"]}>
          <Button type="text" icon={<PlusOutlined />}>Add Row</Button>
        </Dropdown>
      </Row>
    </Form>



  );
};


export default PageBlocks;