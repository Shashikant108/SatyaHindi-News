
import { useEffect, useState } from "react";
import { Table, Button, Input, Dropdown, Popconfirm, Menu, Spin, Form, Drawer, Select, notification, message } from "antd";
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
  const [stateId, setStateId] = useState<{ stateID: number; stateName: string; }[]>([]);
  const [editPartyID, setEditPartyID] = useState<string | null>(null);

  console.log(file)

  const [form] = Form.useForm();

  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
  };


  const handleClear = () => {
    setQuery("");
    setSearch("");
  };


  const fetchPartyList = async () => {
    setLoading(true);
    setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

    try {
      const query = createQueryString({
        page, recPerPage: pageSize, q: search, electionId: localStorage.getItem('electionID'),
      });

      const response = await featuredFetch<ApiResult<{ data: PartyResult[]; paginationInfo: { total: number } }>>({
        input: `election/list/party?${query}`,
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
          response.payload.data.map((partyData: any) => {

            return {
              ID: partyData.ID,
              TitleLng: partyData.party.politicalPartyLng,
              Title: partyData.party.politicalParty,
              Photo: partyData.media.thumbnail || "",
              Lead: partyData.seats.leadSeats || 0,
              Won: partyData.seats.wonSeats || 0
              ,
            };
          })
        );

        setTotalRecords(response.payload.paginationInfo.total); // ✅ Correct total count
      } else {
        console.error("No data found or invalid response structure");
      }
    } catch (error: any) {
      message.error(error)

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchPartyList()

  }, [page, search, pageSize, partyData])


  const openDrawer = () => {
    setDrawerVisible(true);
    fetchStateID()

  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    form.resetFields();
    setPreview("")
  };



  const handleDeleteParty = async (partyId: number) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        notification.error({
          message: "Authentication failed. Please log in again.",
          placement: "top",
        });
        return;
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `election/${partyId}/delete/party`,
        init: {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1) {
        message.success(response?.message || "Party deleted successfully.",
        );
        // Refresh the party list after successful deletion
        fetchPartyList();
      }
    } catch (error) {
      console.error("❌ Error deleting party:", error);
      notification.error({
        message: "An error occurred while deleting the party.",
        placement: "top",
      });
    }
  };

  const fetchStateID = async () => {

    try {
      setLoading(true);

      const query = createQueryString({
        page, recPerPage: pageSize, q: search, orderBy: "asc",
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `master-data/list/indian-states?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });


      console.log(response, "yuhjjhuhugh")


      if (response && response.status === 1 && response.payload) {
        console.log(response.payload.data, "data")
        const fetchedStateData = response.payload.data.map((state: any) => ({
          stateID: state.ID,
          stateName: state.name,
        }));


        setStateId(fetchedStateData)

      } else {
        console.log(response.message)
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error: any) {

      //  message.error(error);
      console.log(error, "stateIdError")

    } finally {
      setLoading(false);
    }
  };


  const handleEdit = async (partyData: any) => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `election/${partyData.ID}/details/party`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            source: "web-admin",
          },
        },
      });


      if (response && response.status === 1) {
        const data = response.payload;

        setEditPartyID(partyData.ID);
        setPreview(data.media.thumbnail)

        form.setFieldsValue({
          nameEnglish: data.title,
          nameHindi: data.titleLng,
          partyImage: data.media.thumbnail,
          color: data.media.backgroundColor,
          sequence: data.sequence,
          level: data.state.stateId || null,
        });
      } else {
        message.error(response.message || "Failed to fetch election data.");
      }
    } catch (error: any) {
      message.error(error);
    }
  };


  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const electionID = localStorage.getItem("electionID");

      if (!isEdit && !electionID) {
        message.error("Election ID not found. Please select an election first.");
        return;
      }

      let requestData: any = {
        partyName: values.nameEnglish,
        partyNameLng: values.nameHindi,
        partyImage: imageUrl,
        hexColor: values.color,
        sequence: values.sequence,
        stateId: values.level,
      };

      // Add electionId only when adding a new party
      if (!isEdit) {
        requestData.electionId = electionID;
      }

      const endpoint = isEdit
        ? `election/${editPartyID}/update/party`
        : "election/add/party";
      const method = isEdit ? "PUT" : "POST";

      const response = await featuredFetch<ApiResult<any>>({
        input: endpoint,
        init: {
          method,
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
          },
          body: JSON.stringify(requestData),
        },
      });

      console.log(response, 'response')



      if (response?.status === 1) {
        message.success(
          response.message || (isEdit ? "Party updated successfully!" : "Party added successfully!"),
        );

        form.resetFields();
      } else {
        message.error(
          response?.message || (isEdit ? "Failed to update election" : "Failed to add election"),
        );
      }
    } catch (error: any) {
      message.error(error)

    }

    form.resetFields()
    setDrawerVisible(false);
    fetchPartyList();
  };


  const uploadImage = async (file: File) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("imageFile", file);

      const response = await featuredFetch<ApiResult<any>>({
        input: "media/upload",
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
    setImageUrl(null)
  };




  const handleBulkUpdate = async () => {
    const requestData = data.map((party) => {
      return ({
        ID: party.ID,
        won: party.Won ?? 0,
        lead: party.Lead ?? 0,
      })
    });
    if (requestData && requestData.length) {
      try {
        const response = await featuredFetch<ApiResult<any>>({
          input: `election/update/party/results`,
          init: {
            method: "PUT",
            headers: {
              source: "web-admin",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ data: requestData })
          },
        });

        if (response && response.status === 1) {
          message.success(response.message || "Party results updated successfully!");
        }
        fetchPartyList()


      } catch (error: any) {
        message.error(error);
        console.error("Error:", error);
      }

    }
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
      width: "10%",
      render: (_: any, __: PartyResult, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },

    {
      title: "Photo",
      dataIndex: "photo",
      key: "photo",
      render: (_, record) => <img src={record?.Photo || "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png"} alt="" className="w-10 h-10 rounded-md object-cover" crossOrigin="anonymous" />
    },
    {
      title: "Title", dataIndex: "title", key: "title", width: "30%",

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
          onChange={(e) => {
            const value = Math.max(0, Number(e.target.value)); // Ensure value is non-negative
            handleInputChange(record.ID, "Lead", value)
          }}
          min={0}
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
          onChange={(e) => {
            const value = Math.max(0, Number(e.target.value)); // Ensure value is non-negative
            handleInputChange(record.ID, "Won", value);
          }}
          min={0} // Prevents using the minus button in number input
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
                onConfirm={() => handleDeleteParty(Number(record.ID))}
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
          {/* <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          /> */}

          <Input
            placeholder="Search here"
            className="w-full lg:w-1/4 rounded-md"
            prefix={<SearchOutlined />}
            value={query}
            onChange={(e) => setQuery(e.target.value.toLowerCase())}
            onPressEnter={handleSearch}
            onClear={handleClear}
            allowClear
          />
          <div className="flex gap-4">
            <button className="btn" onClick={handleBulkUpdate}>Update Result</button>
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

              <Form.Item name="color" label="Color (Hexadecimal)" rules={[{ required: true, message: "Please enter the party name" }]}>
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
                  {stateId.map((states) => (
                    <Select.Option key={states.stateID} value={states.stateID}>
                      {states.stateName}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              {/* <Form.Item name="sequence" label="Sequence" rules={[{ required: true, message: "Please enter the sequence number" }]}>
                <Input type="number" placeholder="0" />
              </Form.Item> */}


              <Form.Item
                name="sequence"
                label="Sequence"
                rules={[{ required: true, message: "Please enter the sequence number" }]}
              >
                <Input
                  type="number"
                  placeholder="0"
                  min="0" // Prevents negative values
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (value < 0) {
                      e.target.value = "0"; // Reset to 0 if negative
                    }
                  }}
                />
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
