
import { useEffect, useRef, useState } from "react";
import { Table, Button, Input, Dropdown, Popconfirm, Menu, Spin, Form, Drawer, Select, notification, message, Pagination } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EllipsisOutlined, InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { IoIosClose } from "react-icons/io";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { createQueryString } from "../../../utils/helpers";

interface PartyResult {
  ID: string;
  Photo: string;
  Title: string;
  TitleLng: string;
  Lead: number;
  Won: number;
}

export default function PartyResults(partyData: any) {

  const [data, setData] = useState<PartyResult[]>([]);

  const [searchParty, setSearchParty] = useState("")
  const [pageParty, setPageParty] = useState(1);
  const [pageSizeParty, setPageSizeParty] = useState(50)
  const [loading, setLoading] = useState(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [totalRecords, setTotalRecords] = useState(0);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isEdit, setIsEdit] = useState<Boolean>(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [stateId, setStateId] = useState<{ stateID: number; stateName: string; }[]>([]);
  const [editPartyID, setEditPartyID] = useState<string | null>(null);


  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false); // ✅ Upload state
  const [imageList, setImageList] = useState<string[]>([]);
  const [totalImages, setTotalImages] = useState(0); // Total 
  const [imgPerPage, setImgPerPage] = useState(51);
  const [imagequery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recPerPage = 16;
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;


  const [form] = Form.useForm();

  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearchParty(query);
  };


  const handleClear = () => {
    setQuery("");
    setSearchParty("");
  };


  const fetchPartyList = async () => {
    setLoading(true);
    setData([]); // ✅ Pehle data clear kar do taaki extra rows flash na ho

    try {
      const query = createQueryString({
        pageParty, recPerPage: pageSizeParty, q: searchParty, electionId: localStorage.getItem('electionID'),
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
              Photo: partyData.media?.thumbnail || "",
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

  }, [pageParty, searchParty, pageSizeParty, partyData])


  const openDrawer = () => {
    setDrawerVisible(true);
    fetchStateID()

  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    form.resetFields();
    setImageUrl("")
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
        pageParty, recPerPage: pageSizeParty, q: searchParty, orderBy: "asc",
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




      if (response && response.status === 1 && response.payload) {
        const fetchedStateData = response.payload.data.map((state: any) => ({
          stateID: state.ID,
          stateName: state.name,
        }));


        setStateId(fetchedStateData)

      } else {

      }
    } catch (error: any) {

      //  message.error(error);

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
        setImageUrl(data.media.thumbnail)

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


  const handleImageSearch = () => {
    setImageSearch(imagequery);
  };
  const handleImageClear = () => {
    setImageQuery("");
    setImageSearch("");
  };
  const fetchImages = async (page = 1) => {
    try {
      setImageList([])
      setTotalImages(0)
      setLoading(true);

      const query = createQueryString({
        page,
        recPerPage: imgPerPage,
        q: imageSearch,
        fileType: "image"

      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1 && response?.payload?.data) {
        setImageList(response.payload.data); // ✅ Store full media object (not just title)
        setTotalImages(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message || "Failed to load images");
      }
    } catch (err: any) {
      // message.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchImages(currentPage);
    }

  }, [open, currentPage, imageSearch]);

  const handleRemove = () => {
    setImageUrl(null)
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);

      e.target.value = "";

    }
  };

  const handleFiles = async (files: FileList) => {
    const selectedFile = files[0];


    const img = new Image();
    const objectUrl = URL.createObjectURL(selectedFile);
    img.src = objectUrl;

    img.onload = async () => {
      const width = img.width;
      const height = img.height;
      const aspectRatio = width / height;

      // ✅ Validate image dimensions and aspect ratio
      if (width < 534 || height < 300 || aspectRatio < 1.71 || aspectRatio > 1.79) {
        message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
        URL.revokeObjectURL(objectUrl); // ✅ Prevent memory leak
        return;
      }



      setImageUrl(objectUrl); // ✅ Show temporary preview before upload
      setIsUploading(true);

      try {
        await uploadImage(selectedFile); // ✅ Upload image
        message.success("Image uploaded successfully!");
        fetchImages()
      } catch (error: any) {
        message.error(error.message || "Image upload failed.");
      } finally {
        setIsUploading(false); // ✅ Hide "Uploading..." message
        URL.revokeObjectURL(objectUrl); // ✅ Clean up memory
      }
    };

    img.onerror = () => {
      alert("Invalid image file.");
      URL.revokeObjectURL(objectUrl); // ✅ Cleanup
    };
  };

  const uploadImage = async (file: File) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");
      const formData = new FormData();
      formData.append("file", file);

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/image`, // API URL
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`, // ✅ No need for Content-Type with FormData
            source: "web-admin",
          },
          body: formData, // ✅ Pass FormData directly
        },
      });

      if (response && response.status === 1) {

        setImageUrl(response.payload.filePath);


      } else {
        throw new Error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      throw new Error(error.message || "Error while uploading.");
    }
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
        return (pageParty - 1) * pageSizeParty + index + 1; // Adjust serial number based on current page and page size
      },
    },

    {
      title: "Photo",
      dataIndex: "photo",
      key: "photo",
      render: (_, record) => {
        return (
          <img
            src={record?.Photo || "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png"}
            alt="Candidate"
            className="w-10 h-10 rounded-md object-cover"
          />
        );
      },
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
            onChange={(e) => setSearchParty(e.target.value)}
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
          loading={{
            spinning: loading,
            indicator: <Spin indicator={redLoaderIcon} />,
          }}

          rowKey="ID" // ✅ Yahan `ID` specify karein taaki unique key ka issue solve ho

          pagination={{
            current: pageParty,
            pageSize: pageSizeParty,
            total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

            onChange: (newPage, newSize) => {
              setPageParty(newPage);
              setPageSizeParty(newSize);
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
                <Select placeholder="Level"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }>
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


            <Form.Item
              className="h-32 w-full aspect-[16/9] border-dashed border flex items-center justify-center"
            >
              <label
                className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                onClick={() => setOpen(true)} // ✅ Click karne par Drawer ya File Upload khul jayega
              >
                {
                  imageUrl ? (

                    <div className="  relative"  >
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className=" h-32  object-fill rounded-md shadow-md"
                      />
                    </div>

                  )

                    : (
                      <>
                        <PlusOutlined />
                        Add image

                      </>
                    )}
              </label>


              {imageUrl &&
                <div onClick={handleRemove} className='absolute -right-6 -top-5 border cursor-pointer  border-red-600   text-red-500  rounded-full ' >
                  <IoIosClose size={25} />
                </div>
              }


            </Form.Item>
            <div className="flex  gap-2">
              <button className="btn" onClick={handleSave}>Save</button>
            </div>
          </Form>

        </div>


        <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>

          <div
            className={`p-6 border-2 rounded-md  border-gray-300 bg-gray-50 hover:border-red-500  border-dashed transition duration-200`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center">
              <InboxOutlined className="text-4xl text-red-500" />
              <p className="text-lg font-medium text-gray-700">Click or drag file to this area to upload</p>
            </div>
            <div className="mt-4 flex justify-center">
              <label
                htmlFor="fileInput"
                className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
              >
                {isUploading ? <Spin indicator={whiteLoaderIcon} className="mr-2" /> : <PlusOutlined className="mr-2" />}
                {isUploading ? "Uploading..." : "Upload Image"}
              </label>
              <input id="fileInput" ref={fileInputRef}
                type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>
          </div>


          <div className='mt-20'>

            <Input
              placeholder="Search here"
              className="w-1/3  rounded-md"
              prefix={<SearchOutlined />}
              value={imagequery}
              onChange={(e) => setImageQuery(e.target.value.toLowerCase())}
              onPressEnter={handleImageSearch}
              onClear={handleImageClear}
              allowClear
            />


            <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px]  lg:auto-rows-[140px]">

              {imageList.length > 0 ? (
                imageList.map((image: any, index: number) => (
                  <div
                    key={index}
                    className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer `}

                    onClick={() => {
                      setImageUrl(image.filePath)
                      setOpen(false); // ✅ Close the Drawer
                    }}
                  >
                    <img
                      src={image.filePath}
                      alt={image.title || `Uploaded-${index}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))
              ) : (
                <p className="text-gray-500 col-span-3 text-center">No images found</p>
              )}
            </div>


            {totalImages > recPerPage && (
              <div className="mt-5 flex justify-center">
                <Pagination
                  current={currentPage}
                  pageSize={imgPerPage}
                  total={totalImages}
                  onChange={(page: number, size: number) => {
                    setCurrentPage(page)
                    setImgPerPage(size);
                  }}
                  showSizeChanger={false}
                />
              </div>
            )}
          </div>

        </Drawer>


      </Drawer>
    </div>
  );
}
