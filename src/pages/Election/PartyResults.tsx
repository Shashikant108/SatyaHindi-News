import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Popconfirm, Menu, Spin, Form, Drawer, Select } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EllipsisOutlined, LoadingOutlined, SearchOutlined } from "@ant-design/icons";
import { useQueryState } from "nuqs";
import { IoIosClose } from "react-icons/io";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";

interface PartyResult {
  ID: string;
  Photo: string;
  Title: string;
  TitleLng: string;
  Lead: number;
  Won: number;
}

export default function PartyResults(partyData: any) {
  console.log(partyData)

  const [data, setData] = useState<PartyResult[]>([]);

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
  const [loading, setLoading] = useState(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [totalRecords, setTotalRecords] = useState(0);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isEdit, setIsEdit] = useState<Boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [form] = Form.useForm();

  console.log(setTotalRecords, file, imageUrl)



  const fetchPartyList = async () => {
    setLoading(true);
    setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

    try {
      const query = createQueryString({
        page, recPerPage: pageSize, q: search, orderBy: "asc",
      });

      const response = await featuredFetch<ApiResult<{ data: PartyResult[]; paginationInfo: { total: number } }>>({
        input: `master-data/list/political-party?${query}`,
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
        setData(
          response.payload.data.map((party: any) => {
            // Parsing the description string to object
            const description = party.description ? JSON.parse(party.description) : {};

            return {
              ID: party.ID,
              TitleLng: party.nameLng,
              Title: party.name,
              Photo: description.icon || "",
              Lead: party.lead || 0,
              Won: party.won || 0
              ,
            };
          })
        );

        setTotalRecords(response.payload.paginationInfo.total); // ✅ Correct total count
      } else {
        console.error("No data found or invalid response structure");
      }
    } catch (error) {
      console.error("Error fetching elections:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartyList()
  }, [page, search, pageSize])


  const openDrawer = () => {
    setDrawerVisible(true);

  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    form.resetFields();
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      console.log("Saved values:", values);
      closeDrawer();
    });
  };

  const uploadImage = async (file: File) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await featuredFetch<ApiResult<any>>({
        input: "upload/media/local",
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: formData,
        },
      });

      if (response && response.status === 1 && response.payload.length > 0) {
        setImageUrl(response.payload[0].url); // API response se URL set kar rahe hain
        console.log(response.payload[0].url, "imageurl");
      } else {
        console.error("Image upload failed.");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;

    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile)); // Generate preview for UI

      try {
        await uploadImage(selectedFile);
      } catch (error) {
        console.error("Image upload failed:", error);
      }
    }
  };
  const handleRemove = () => {
    setFile(null);
    setPreview(null);
  };

  const handleEdit = (partyID: any) => {
    console.log(partyID)
  }

  const handleInputChange = (key: string, field: keyof PartyResult, value: number) => {
    setData((prevData) =>
      prevData.map((item) =>
        item.ID === key ? { ...item, [field]: value } : item
      )
    );
  };

  const columns: ColumnsType<PartyResult> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: 100,
      render: (_: any, __: PartyResult, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },
    
    {
      title: "Photo",
      dataIndex: "photo",
      key: "photo",
      render: (_, record) => <img src={record?.Photo} alt="" className="w-10 h-10 rounded-md object-cover" crossOrigin="anonymous" />
    },
    {
      title: "Title", dataIndex: "title", key: "title", width: "10%",

      render: (_, record) => (
        <div>
          <div className=" font-semibold text-gray-600">{record.TitleLng}</div>
          <div className="  text-gray-600">{record.Title}</div>
        </div>
      ),

    },

    {
      title: "Lead",
      dataIndex: "lead",
      key: "lead",
      render: (_, record) => (
        <Input
          type="number"
          value={record.Lead}
          className="w-20"
          onChange={(e) => handleInputChange(record.ID, "Lead", Number(e.target.value))}
        />
      ),
    },
    {
      title: "Won",
      dataIndex: "won",
      key: "won",
      render: (_, record) => (
        <Input
          type="number"
          value={record.Won}
          className="w-20"
          onChange={(e) => handleInputChange(record.ID, "Won", Number(e.target.value))}
        />
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_: any, record) => (

        <Dropdown
          overlay={
            <Menu>
              <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => { openDrawer(), setIsEdit(true), handleEdit(record) }}>
                Edit
              </Menu.Item>


              <Popconfirm
                title="Are you sure you want to delete this party?"
                // onConfirm={() => handleDelete(record.key)}
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                  <DeleteOutlined />   Delete
                </button>
              </Popconfirm>


            </Menu>
          }
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button type="text" className="bg-gray-200" icon={<EllipsisOutlined rotate={90} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="">
      <h1 className="text-lg font-bold mb-4">Party Results</h1>

      <div className="bg-gray-100 p-5 rounded-md shadow-md">
        {/* Search Input & Buttons */}
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
          <div className="flex gap-4">
            <button className="btn">Update Result</button>
            <button className="btn" onClick={() => { openDrawer(), setIsEdit(false) }}>Add A Party</button>
          </div>
        </div>



        <Table
          className="border rounded-md"
          columns={columns}
          dataSource={data}
          // loading={loading}
          loading={{
            spinning: loading,
            indicator: <Spin indicator={redLoaderIcon} />,
          }}

          rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

            onChange: (newPage, newSize) => {
              setPage(newPage);
              setPageSize(newSize);
            },
          }}
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
        />
      </div>

      <Drawer width="50%" onClose={closeDrawer} open={drawerVisible} maskClosable={false}>

        <div>
          <h2 className="py-2  mb-8 text-red-600 font-semibold">{isEdit ? "Edit Party" : "Add Party"}</h2>

          <Form form={form} layout="vertical" >


            <div className="grid grid-cols-3 gap-4">

              <Form.Item name="nameHindi" label="Name (In Hindi)" rules={[{ required: true, message: "Please enter the name in Hindi" }]}>
                <Input placeholder="Candidate name in Hindi" />
              </Form.Item>

              <Form.Item name="nameEnglish" label="Name (In English)" rules={[{ required: true, message: "Please enter the name in English" }]}>
                <Input placeholder="Candidate name in English" />
              </Form.Item>

              <Form.Item name="color " label="Color (Hexadecimal)" rules={[{ required: true, message: "Please enter the party name" }]}>
                <Input placeholder="Party color hexadecimal value" />
              </Form.Item>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                label="Level"
                name="level"
                className=""
              >
                <Select placeholder="Level">
                  <Select.Option value="0">0</Select.Option>
                  <Select.Option value="1">1</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item name="sequence" label="Sequence" rules={[{ required: true, message: "Please enter the sequence number" }]}>
                <Input type="number" placeholder="0" />
              </Form.Item>
            </div>


            <Form.Item className="h-32  border-dashed border flex items-center justify-center flex-col gap-3 p-4">
              {/* Hidden File Input */}
              <input
                type="file"
                id="category-image"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
                className="relative"
              />

              {preview ? (
                // Image Preview with Remove Button
                <div >
                  <img

                    src={preview}
                    alt="Preview"
                    className="h-28 w-full object-cover rounded-md shadow-md"
                    crossOrigin="anonymous"
                  />

                  <button onClick={handleRemove} className='absolute -top-4 -right-6  text-red-500  rounded-full p-1' >
                    <IoIosClose size={25} />
                  </button>
                </div>
              ) : (
                // Upload Prompt
                <label
                  htmlFor="category-image"
                  className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 "
                >
                  Drop your files
                  <span className="border border-gray-400 rounded-md px-2 bg-gray-200">Brower files</span>
                </label>
              )}
            </Form.Item>

            <div className="flex  gap-2">
              <button className="btn" onClick={handleSave}>Save</button>
              <button className="btn2" onClick={closeDrawer}>Close</button>
            </div>
          </Form>

        </div>

      </Drawer>
    </div>
  );
}
