
import { useState, useEffect, FC, useMemo } from "react";
import { Input, Select, Button, Row, Col, Space, Dropdown, Menu, Form, message, Popconfirm, Modal, Tooltip, Drawer } from "antd";
import { PlusOutlined, DeleteOutlined, MinusOutlined } from "@ant-design/icons";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Rule } from "antd/es/form";
import { MdOutlinePlaylistAddCheckCircle, MdOutlinePlaylistAddCircle } from "react-icons/md";
import Page from "../Page";

import StoryMap from "./StoryMap/StoryMap";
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
  openPageBlocks: any
}
const PageBlocks: FC<PageBlockProps> = ({ record, openPageBlocks, setOpenPageBlocks, fetchPages }) => {
  console.log(openPageBlocks, setOpenPageBlocks)
  const [form] = Form.useForm();
  const [editInfo, setEditInfo] = useState<{ [key: string]: any }>({});
  const [pageId, setPageId] = useState(null);
  const [blockOptions, setBlockOptions] = useState([{ value: 100, label: "No Block Required" }]);
  const [tempOptions, setTempOptions] = useState([]);
  console.log(openPageBlocks)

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
          locationId: col.locationId || null,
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
            id: `row-${Date.now()}-${index}`,
            layout: [block],
            isExpanded: false,
            titleCount,
            titles: [block.title || ""],
          });
          currentRow = null;
        } else if (block.desktopWidth === "half") {
          if (!currentRow || currentRow.totalSpan >= 12) {
            currentRow = {
              id: `row-${Date.now()}-${index}`,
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
              id: `row-${Date.now()}-${index}`,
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

      form.setFieldsValue({ rows: formattedValues.rows });
      setRows(formattedValues.rows);
      setPageId(editInfo.payload.pageId);
    }
  }, [editInfo]);


  // const handlePriority = async () => {
  //   try {
  //     const formValues = form.getFieldsValue(true);
  //     let globalPriority = 1;
  //     // Flatten and filter out invalid blocks
  //     const formattedBlocks = formValues.rows.flatMap((row: any) =>
  //       row.layout
  //         .filter((block: any) => block.locationId !== null && block.locationId !== undefined)
  //         .map((block: any) => ({
  //           locationId: block.locationId,
  //           priority: globalPriority++,
  //         }))
  //     );
  //     const finalData = {
  //       pageId: pageId,
  //       blocks: formattedBlocks,
  //     };

  //     const response = await featuredFetch<ApiResult<{ message: string }>>({
  //       input: `/block/page-block-priorities`,
  //       init: {
  //         method: "PUT",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //         },
  //         body: JSON.stringify(finalData),
  //       },
  //     });

  //     if (response) {
  //       // setOpenPageBlocks(false);
  //       // form.resetFields();
  //       message.success(response.message);
  //       setEditInfo({})
  //       fetchPages();
  //       fetchPageBlocksDetails()
  //     }
  //   } catch (error) {
  //     console.error("Validation Error:", error);
  //     message.error("Please fill all required fields!");
  //   }
  // };

  const handlePriority = async () => {
    try {
      const formValues = form.getFieldsValue(true);
  
      // ✅ Guard: Check if every block has a valid locationId
      const allBlocksSaved = (formValues.rows || []).every((row: any) =>
        row.layout.every(
          (block: any) => !!block.locationId
        )
      );
  
      if (!allBlocksSaved) {
        message.error("All block sections must be saved before you can change their order.");
        return;
      }
  
      // Prepare priority data
      let globalPriority = 1;
      const formattedBlocks = formValues.rows.flatMap((row: any) =>
        row.layout.map((block: any) => ({
          locationId: block.locationId,
          priority: globalPriority++,
        }))
      );
  
      const finalData = {
        pageId: pageId,
        blocks: formattedBlocks,
      };
  
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/block/page-block-priorities`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(finalData),
        },
      });
  
      if (response) {
        message.success(response.message);
        setEditInfo({});
        fetchPages();
        fetchPageBlocksDetails();
      }
    } catch (error) {
      console.error("Validation Error:", error);
      message.error("Please fill all required fields!");
    }
  };
  
  

  const handleSaveSingleBlock = async (rowIndex: any) => {
  try {
    const allValues = form.getFieldsValue(true);

    let globalPriority = 1;

    // Step 1: Flatten all blocks with global priority
    const allBlocksWithPriority = allValues.rows.flatMap((row: any, rIndex: number) =>
      row.layout
        .filter((block: any) => block.locationId !== null && block.locationId !== undefined)
        .map((block: any) => {
          return {
            rowIndex: rIndex, // Track which row it came from
            locationId: block.locationId || null,
            blockId: block.blockId || null,
            templateId: block.templateId || null,
            contentCount: block.contentCount ?? 0,
            displayLogic: block.displayLogic ?? 0,
            isPaged: block.isPaged ?? 0,
            redirect_url: block.redirect_url || "",
            title: block.title || "",
            linkText: block.linkText || "",
            targetWindow: block.targetWindow || "_self",
            desktopWidth: block.desktopWidth || "full",
            mobileWidth: block.mobileWidth || "full",
            appWidth: block.appWidth || "full",
            priority: globalPriority++,
          };
        })
    );

      // Step 2: Filter only blocks for this row and remove `rowIndex`
      const formattedBlocks = allBlocksWithPriority
      .filter((block:any) => block.rowIndex === rowIndex)
      .map(({ rowIndex, ...blockWithoutRowIndex }:any) => blockWithoutRowIndex); // remove rowIndex

    const finalData = {
      pageId: pageId,
      blocks: formattedBlocks,
    };
    const response = await featuredFetch<ApiResult<{ message: string }>>({
      input: `/block/page-block-update`,
      init: {
        method: "PUT",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
        body: JSON.stringify(finalData),
      },
    });

    if (response) {
      message.success(response.message);
      setEditInfo({});
      fetchPages();
      fetchPageBlocksDetails();
    }
  } catch (error: any) {
    message.error(error?.message || "Something went wrong");
  }
};

  const handlePublishBlock = async (rowIndex: number) => {
    try {
      const allValues = form.getFieldsValue(true);
      const row = allValues?.rows?.[rowIndex];

      if (!row || !row.layout || !Array.isArray(row.layout)) {
        return message.error("Invalid row data");
      }

      const publishData = row.layout.map((block: any) => ({
        pageId: Number(pageId), // Ensure it's a number if needed
        locationId: block.locationId,
        status: 1,
      }));

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/block/page-block/published-section`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(publishData), // directly pass array
        },
      });

      if (response) {
        message.success(response.message);
        setEditInfo({});
        fetchPages();
        fetchPageBlocksDetails();
      }
    } catch (error: any) {
      message.error(error?.message || "Something went wrong");
    }
  };



  // const handleSave = async () => {
  //   try {
  //     const formValues = form.getFieldsValue(true);
  //     let globalPriority = 1;
  //     const formattedBlocks = formValues.rows.flatMap((row: any) =>
  //       row.layout.map((block: any) => ({
  //         locationId: block.locationId || null,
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
  //         priority: globalPriority++,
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
  //       fetchPages();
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
              label: `${block.blockNameLng} (${block.blockName})`,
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
            label: `${temp.nameLng} (${temp.name})`,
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
    const existingRows = form.getFieldValue("rows") || [];

    const updatedRows = [
      ...existingRows.slice(0, index + 1),
      newRow,
      ...existingRows.slice(index + 1),
    ];

    form.setFieldsValue({ rows: updatedRows });
    setRows(updatedRows);
  };

  // const removeRow = (rowId: string) => {
  //   setRows((prevRows) => {
  //     const updatedRows = prevRows.filter((row) => row.id !== rowId);
  //     form.setFieldsValue({ rows: updatedRows }); // Form ko bhi update karo
  //     return updatedRows;
  //   });

  // };

  const removeRow = async (rowId: string) => {
    const currentRows = form.getFieldValue("rows") || [];
    const targetRow = currentRows.find((row: any) => row.id === rowId);
    const layoutList = targetRow?.layout;

    // CASE 1: Direct delete if new row (no saved locationId)
    const isUnsaved = !layoutList || layoutList.every((item: any) => !item.locationId);

    if (isUnsaved) {
      const updatedRows = currentRows.filter((row: any) => row.id !== rowId);
      setRows(updatedRows);
      form.setFieldsValue({ rows: updatedRows });
      return;
    }

    // CASE 2: Saved row — prepare API delete
    const bodyData = layoutList.map((item: any) => ({
      pageId: pageId,
      locationId: item.locationId,
    }));

    try {
      const response = await featuredFetch<ApiResult<{ success: boolean; message: string }>>({
        input: `/block/page-block-delete`,
        init: {
          method: "DELETE",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(bodyData),
        },
      });

      const results = response?.payload?.results || [];
      const allSuccess = results.length > 0 && results.every((r:any) => r.success);

      if (allSuccess) {
        message.success(response.message);
        const updatedRows = currentRows.filter((row: any) => row.id !== rowId);
        setRows(updatedRows);
        form.setFieldsValue({ rows: updatedRows });
        fetchPages();
      } else {
        // CASE 3: Story mapped — ask for confirmation
        Modal.confirm({
          title: "This block is mapped with a story.",
          content: response?.payload?.message || "Remove mapping from story and delete block?",
          okText: "Remove Mapping & Delete",
          cancelText: "Cancel",
          okButtonProps: { danger: true },
          async onOk() {
            try {
              const retry = await featuredFetch({
                input: `/block/map-story-delete`,
                init: {
                  method: "DELETE",
                  headers: {
                    source: "web-admin",
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                  },
                  body: JSON.stringify(bodyData),
                },
              });

              if (retry?.payload?.success) {
                message.success("Block and mapping deleted successfully.");
                const updatedRows = currentRows.filter((row: any) => row.id !== rowId);
                setRows(updatedRows);
                form.setFieldsValue({ rows: updatedRows });
                fetchPages();
              } else {
                message.error(retry?.payload?.message || "Failed to delete block.");
              }
            } catch (error) {
              console.error("Mapping deletion failed:", error);
              message.error("Failed to remove story mapping.");
            }
          },
        });
      }
    } catch (error) {
      console.error("Delete Block Error:", error);
      message.error("Failed to delete block.");
    }
  };

  // const handleDragEnd = (result: any) => {
  //   if (!result.destination) return;
  //   let currentRows = JSON.parse(JSON.stringify(form.getFieldValue("rows") || rows));
  //   const [movedItem] = currentRows.splice(result.source.index, 1);
  //   let movedRowData = { ...movedItem, isExpanded: false };
  //   currentRows.splice(result.destination.index, 0, movedRowData);
  //   form.setFieldsValue({ rows: currentRows });
  //   setRows(currentRows);
  //   handlePriority();
  // };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
  
    const formValues = form.getFieldsValue(true);
  
    const allBlocksSaved = (formValues.rows || []).every((row: any) =>
      row.layout.every(
        (block: any) => !!block.locationId 
      )
    );
  
    if (!allBlocksSaved) {
      message.error("All block sections must be saved before you can change their order.");
      return;
    }
  
    const currentRows = JSON.parse(
      JSON.stringify(form.getFieldValue("rows") || rows)
    );
    const [movedItem] = currentRows.splice(result.source.index, 1);
    const movedRowData = { ...movedItem, isExpanded: false };
    currentRows.splice(result.destination.index, 0, movedRowData);
  
    form.setFieldsValue({ rows: currentRows });
    setRows(currentRows);
  
    handlePriority();
  };
  
  
  const formValues = form.getFieldsValue(true);
  const allBlocksSaved = (formValues.rows || []).every((row: any) =>
    row.layout.every(
      (block: any) =>
        block.locationId !== null && block.locationId !== undefined
    )
  );
  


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



  const handleStoryOpen = (record: any) => {
    setSelectedRecord(record.selectedBlock);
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
          <Row justify="space-between" align="middle" style={{ marginBottom: "24px" }}>
            {/* <Col></Col>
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
          </Col> */}
          </Row>
        </Row>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="rows">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                style={{ overflow: "visible" }}
              >
                {rows.map((row: any, rowIndex) => (





                  <Draggable key={row.id} draggableId={row.id} index={rowIndex} isDragDisabled={!allBlocksSaved} >
                    {(provided) => (

                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        style={{
                          marginBottom: "24px",
                          // border: "1px dashed #ff4d4f",
                          border: `1px dashed ${row.layout.some(
                            (col: any) => col.status === 0 || col.status === undefined || col.status === null
                          )
                              ? "#ff4d4f" // Red border if status is 0 or missing
                              : "#52c41a" // Green border if all are active
                            }`,

                          padding: "5px 20px 20px 20px",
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
                              {/* <Button
                              type="text"
                              icon={<DeleteOutlined />}
                              onClick={() => removeRow(row.id)}
                            /> */}


                              <Popconfirm
                                title="Are you sure you want to delete this row?"
                                onConfirm={() => removeRow(row.id)}
                                okText="Yes"
                                cancelText="No"
                                okButtonProps={{ danger: true }}
                              >
                                <Button type="text" icon={<DeleteOutlined />} />
                              </Popconfirm>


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
                                  if (layoutWidths.includes("half")) {
                                    width = "50%";
                                  }
                                  // else if (layoutWidths.includes("3-quarter") || layoutWidths.includes("quarter")) {
                                  //   width = index === 0 ? "70%" : "30%";
                                  // }
                                  else if (
                                    (layoutWidths.includes("quarter") && layoutWidths.includes("3-quarter")) ||
                                    (layoutWidths[0] === "quarter" && layoutWidths[1] === "3-quarter") ||
                                    (layoutWidths[0] === "3-quarter" && layoutWidths[1] === "quarter")
                                  ) {
                                    width = row.layout[index]?.desktopWidth === "3-quarter" ? "70%" : "30%";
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
                          <>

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



                                  {
                                    label: "",
                                    name: "locationId",
                                    type: "input",
                                    hidden: true,
                                  }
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
                                                rules={[
                                                  {
                                                    required: ["blockId", "templateId", "contentCount", "targetWindow", "displayLogic", "isPaged"].includes(field.name),
                                                    message: `${field.label} is required`
                                                  },
                                                  ...(field.name === "contentCount"
                                                    ? ([{ type: "number", min: 1, message: "Content Count must be at least 1" }] as Rule[])
                                                    : []),
                                                ]}

                                              >
                                                {field.type === "input" ? (
                                                  <Input placeholder={field.placeholder} disabled={field.disabled} hidden={field.hidden} />
                                                ) : (
                                                  <Select
                                                    options={field.options}
                                                    disabled={field.disabled}
                                                    showSearch={field.showSearch || false}
                                                    filterOption={(input: any, option: any) =>
                                                      option?.label?.toLowerCase().includes(input.toLowerCase())
                                                    }


                                                  />
                                                )}
                                              </Form.Item>


                                            </Col>
                                          ))}
                                        </Row>
                                      ))}
                                      {row.layout.some((col: any) => col.status === 0) && (

                                        <div className="flex justify-center items-center mt-4 space-x-4">
                                          {col.displayLogic === 0 ? (
                                            <Tooltip title="Click to Manually Add Story" placement="top">

                                              <button
                                                className="flex items-center gap-2 text-red-600 hover:text-red-700 cursor-pointer font-medium transition-all duration-200"
                                                onClick={() => handleStoryOpen({ ...row, selectedBlock: col })}  // Pass specific block
                                              >
                                                <MdOutlinePlaylistAddCircle size={28} />
                                                <span>Add stories manually</span>
                                              </button>
                                            </Tooltip>
                                          ) : (
                                            <Tooltip title="Automatic Mode Enabled. No Manual Changes Allowed" placement="top">
                                              <div className="flex items-center gap-2 text-gray-500 cursor-not-allowed font-medium">
                                                <MdOutlinePlaylistAddCheckCircle size={28} />
                                                <span>Add stories automatically</span>
                                              </div>
                                            </Tooltip>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                    {/* Save Button */}
                                    {/* <div className="flex justify-end mt-4">
                                        <button className="btn"    onClick={() => handleSaveSingleBlock(rowIndex, colIndex)}>
                                          Save
                                        </button>
                                      </div> */}
                                  </Col>
                                );
                              })}


                            </Row>


                            {/* Row Save Button (outside the column loop) */}
                            <div className="flex justify-end mt-4 space-x-2">
                              <button className="btn" onClick={() => handleSaveSingleBlock(rowIndex)}>
                                Save
                              </button>
                              {row.layout.some((col: any) => col.status === 0) && (
                                <button
                                  className="btn"
                                  onClick={() => handlePublishBlock(rowIndex)}
                                >
                                  Publish
                                </button>
                              )}
                            </div>


                          </>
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

      <Drawer width="90%" onClose={() => setOpenDrawer(false)} open={openDrawer}>
        <StoryMap blockData={selectedRecord} setOpenDrawer={setOpenDrawer} openDrawer={openDrawer} pageId={pageId} fetchManageStory={fetchPages} setOpenPageBlocks={setOpenPageBlocks} />
      </Drawer>

    </>



  );
};


export default PageBlocks;










