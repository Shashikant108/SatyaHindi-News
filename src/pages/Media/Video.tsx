


import { DeleteOutlined, DownloadOutlined, EditOutlined, EllipsisOutlined, InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Dropdown, Form, Input, Menu, message, Modal, Popconfirm, Spin, Switch } from "antd";
import Table, { ColumnsType } from "antd/es/table";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { MdOutlineVideoSettings } from "react-icons/md";
import { LiaFileVideo } from "react-icons/lia";
import Permissiondenied from "../notFound/Permissiondenied";



interface MediaVideos {
  ID: Number;
  title: string;
  titleLng: string;
  mimeType: string;
  altText: string;
  description?: string;
  thumbnail?: string;
  video: string
  lastModifiedOn?: string;
  uploadedBy?: any


}

export default function Video() {

  const [data, setData] = useState<MediaVideos[]>([]);
  const [loading, setLoading] = useState(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;

  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [editingMedia, setEditingMedia] = useState<MediaVideos | null>(null);
  const tableTopRef = useRef<HTMLDivElement | null>(null);

  const [form] = Form.useForm();

  const { checkPermission } = usePermissions();

  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
    // setPageSize(50)
    setPage(1)
  };



  const handleClear = () => {
    setQuery("");
    setSearch("");
  };

  const handleDrawerClose = () => {
    setIsDrawerVisible(false);
    form.resetFields();
  };



  const fetchVideos = async () => {
    try {
      setData([])
      setLoading(true);
      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        fileType: "video"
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


      if (response && response.status === 1 && response?.payload) {
        const fetchedData: MediaVideos[] = response.payload.data.map((Media: any) => ({
          ID: Media.ID,
          title: Media.title,
          titleLng: Media.titleLng,
          lastModifiedOn: Media.updatedOn ? Media.updatedOn : Media.createdOn,
          altText: Media.altText,
          mimeType: Media.mimeType.replace("video/", ""),
          description: Media.description,
          thumbnail: Media.thumbnail,
          video: Media.filePath,
          uploadedBy: Media.uploadedBy

        }));

        setData(fetchedData);
        // setImageList(response.payload.data); // ✅ Store full media object (not just title)
        setTotalRecords(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message || "Failed to load ");
      }
    } catch (err: any) {
      message.error(err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (search) {
      setQuery(search || ""); // ✅ Sync input field with URL when search changes
    }
    setLoading(true);
    fetchVideos();

  }, [page, pageSize, search]);



  const handleEdit = async (media: MediaVideos) => {
    setIsDrawerVisible(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `media/details/${media.ID}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1 && response?.payload) {
        const MediaData = response.payload;
        setEditingMedia(MediaData);
        form.setFieldsValue({
          titleLng: MediaData.titleLng || "",
          title: MediaData.title || "",
          description: MediaData.description || "",
          status: MediaData.status
        });

      } else {
        message.error(response.message || "failed to fetch details")
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };


  const handleSave = async () => {
    try {
      // Validate form fields
      const values = await form.validateFields();

      const token = localStorage.getItem("CMS_TOKEN");
      if (!token) {
        message.error(
          "Authentication failed. Please log in again.",
        );
        return;
      }

      if (!editingMedia) {
        message.error("No media selected for editing.");
        return;
      }


      let requestData: any = {
        mediaTitle: values.title || editingMedia.title,
        mediaTitleLng: values.titleLng || editingMedia.titleLng,
        mediaDesc: values.description || editingMedia.description,
        // status: 1
        status: values.status === true ? 1 : 0,


      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/update/${editingMedia.ID}`,
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: JSON.stringify(requestData),
        },
      });
      if (response?.status === 1) {
        message.success(response.message);
        handleDrawerClose()
        fetchVideos()
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
    }
  };


  const handleDelete = async (Media: any) => {

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/remove/${Media.ID}`, // API URL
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
        setData((prevData) => prevData.filter((item) => item.ID !== Media.ID));
        message.success("Media deleted successfully.");
      } else {
        message.error("Failed to delete category.");
      }
    } catch (error) {
      message.error("An error occurred while deleting the category.");
    }
    fetchVideos();
  }



  const [videoFile, setVideoFile] = useState<File | any>(null);
  const [uploadVideoModalVisible, setUploadVideoModalVisible] = useState(false);
  const [videoUploadForm] = Form.useForm();
  const [isVideoUploading, setIsVideoUploading] = useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);


  const handleVideoDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleVideoDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleVideoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleVideoFileForPreview(files[0]);
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleVideoFileForPreview(e.target.files[0]);
      e.target.value = ""; // Reset
    }
  };
  const handleVideoFileForPreview = (file: File) => {
    if (!file.type.startsWith('video/')) {
      message.error("Only video files are allowed!");
      return;
    }

    const url = URL.createObjectURL(file); // 👈 create blob preview
    setVideoPreviewUrl(url);
    setVideoFile(file);
    setUploadVideoModalVisible(true);
  };



  const handleVideoUpload = async () => {
    try {
      const values = await videoUploadForm.validateFields();

      if (!videoFile) {
        message.error("No video file selected!");
        return;
      }

      setIsVideoUploading(true);
      const token = localStorage.getItem("CMS_TOKEN");
      const formData = new FormData();
      formData.append("file", videoFile);
      formData.append("mediaTitle", values.title);
      formData.append("mediaTitleLng", values.titleLng);
      // formData.append("altText", values.altText || "");
      formData.append("fileType", "2"); // fileType 2 for videos

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/video`,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: formData,
        },
      });

      if (response && response.status === 1) {
        message.success(response.message || "Video uploaded successfully!");
        setUploadVideoModalVisible(false);
        fetchVideos(); // your list refresh method
      } else {
        message.error(response?.message || "Video upload failed.");
      }
    } catch (error: any) {
      message.error(error || "Error uploading video");
    } finally {
      setIsVideoUploading(false);
      setVideoFile(null);
      videoUploadForm.resetFields();
    }
  };

  const handleVideoModalClose = () => {
    setUploadVideoModalVisible(false);
    setVideoFile(null);
    videoUploadForm.resetFields();

    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl); // 👈 cleanup blob
      setVideoPreviewUrl(null);
    }
  };


  const [isHindiValid, setIsHindiValid] = useState(true);

  // allowed charter
  // Hindi consonants (क, ख, ग... ह)
  // Hindi vowels (अ, आ, इ, ई... औ)
  // Matras (ा, ि, ी... ौ)
  // Special Hindi signs (ं, ः, ँ)
  // Nukta (़), Chandrabindu
  // Space ( )
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const hindiRegex = /^[\u0900-\u097F\s]+$/;

    if (value === "" || hindiRegex.test(value)) {
      setIsHindiValid(true);
    } else {
      setIsHindiValid(false);
      message.error("Please enter only Hindi characters.");
    }
  };
  // const handleDownload = (videoUrl) => {
  //   if (!videoUrl) {
  //     console.error("No video URL found!");
  //     return;
  //   }

  //   const link = document.createElement("a");
  //   link.href = videoUrl;
  //   link.setAttribute("download", "video.mp4"); // Force download
  //   link.style.display = "none";

  //   document.body.appendChild(link);
  //   link.click();
  //   document.body.removeChild(link);
  // };


  const columns: ColumnsType<MediaVideos> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "7%",
      render: (_: any, __: MediaVideos, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },

    {
      title: "Preview",
      dataIndex: "thumbnail",
      key: "thumbnail",
      width: "18%",
      render: (_, record) => {
        const handleVideoPlay = () => {
          if (record.video) {
            window.open(record.video, "_blank"); // Video link naye tab me open karega
          }
        };
        return (
          <div className=" cursor-pointer" onClick={handleVideoPlay}>
            {record.thumbnail ? (
              <img
                src={record.thumbnail}
                alt="Preview"
                className="w-full rounded-md object-cover"
              />
            ) : (
              <LiaFileVideo className="  text-4xl text-gray-700" />
            )}
          </div>
        );
      },

    },


    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "30%",

      render: (_, record) => {

        const details = [
          record.mimeType
            ? `<span class=" font-semibold">File Type:</span> <span class="uppercase">${record.mimeType}</span>`
            : null,
          record.altText
            ? `<span class="font-semibold">Alt Text:</span> ${record.altText}`
            : null,
        ]
          .filter(Boolean) // ❌ Null, undefined, empty string hata dega
          .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

        return (
          <div className="flex items-center gap-3">

            <div className="flex flex-col">
              <div className=" font-semibold text-gray-600">{record.titleLng}</div>
              <div className="  text-gray-600">{record.title}</div>
              {/* <div className="  text-gray-600">{record.lastModifiedOn}</div> */}
              {details && (
                <div
                  className="text-gray-900 mt-2"
                  dangerouslySetInnerHTML={{ __html: details }} // ✅ HTML render karne ke liye
                />
              )}{" "}
            </div>
          </div>
        );
      },

    },

    {
      title: <span className="font-semibold text-grey-500">Uploaded By</span>,
      dataIndex: "uploadedBy",
      key: "uploadedBy",
      width: "20%",
      align: "center",
      render: (_, record) => {

        return (
          <div className={`border rounded px-3 py-1 text-xs font-semibold flex flex-col items-center bg-green-100 text-green-700 border-green-300`}>
            <span>{record.uploadedBy}</span>

            <span className="text-[10px] text-gray-500 font-semibold mt-1">
              {record.lastModifiedOn}
            </span>

          </div>
        );
      }
    },
    { title: "Description", dataIndex: "description", key: "description", width: "30%", align: "center" },

    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const canEdit = checkPermission("videos", "aEdit");
        const canDelete = checkPermission("videos", "aDelete");
        const menu = (
          <Menu>
            {canEdit && (

              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => {
                  handleEdit(record);
                }}
              >
                Edit
              </Menu.Item>
            )}

            <Menu.Item key="download" icon={<DownloadOutlined />}>
              <a href={record.video} target="_blank" download rel="noopener noreferrer" >
                Download Video
              </a>
            </Menu.Item>

            {/* <Menu.Item key="download" icon={<DownloadOutlined />} onClick={() => handleDownload(record.video)}>
              Download
            </Menu.Item> */}

            {canDelete && (

              <Popconfirm
                title="Are you sure you want to delete this MediaVideos?"
                onConfirm={() => handleDelete(record)} // Corrected parameter
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <button className=" w-full flex gap-2 text-[#dc2626]  hover:border-[#dc2626] hover:border pl-3 p-1 rounded-[4px] mt-1" >
                  <DeleteOutlined />   Delete
                </button>
              </Popconfirm>
            )}
          </Menu>
        )



        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
          </Dropdown>
        );
      }
    },
  ];



  return (
    <>
      {checkPermission("videos", "aView") ? (
        <div className="bg-gray-100 " ref={tableTopRef}>
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2 "> <MdOutlineVideoSettings /> Video</h1>
          <div className="bg-white p-5 rounded-md shadow-md">

            {checkPermission("videos", "aAdd") && (

              <>
                <div
                  className="p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200"
                  onDragEnter={handleVideoDragEnter}
                  onDragLeave={handleVideoDragLeave}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleVideoDrop}
                >
                  <div className="flex flex-col items-center justify-center">
                    <InboxOutlined className="text-4xl text-red-500" />
                    <p className="text-lg font-medium text-gray-700">
                      Drag & drop video here or click to select
                    </p>
                  </div>
                  <div className="mt-4 flex justify-center">
                    <label
                      htmlFor="videoFileInput"
                      className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
                    >
                      <PlusOutlined className="mr-2" />
                      Upload Video
                    </label>
                    <input
                      id="videoFileInput"
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleVideoFileChange}
                    />
                  </div>
                </div>
                <Modal
                  title="Upload Video"
                  visible={uploadVideoModalVisible}
                  onCancel={handleVideoModalClose}
                  width={800}
                  footer={null}
                >
                  <div className="flex gap-6">
                    <div className="border rounded-md p-2">
                      {videoPreviewUrl && (
                        <video
                          src={videoPreviewUrl}
                          controls
                          className="w-full h-48 object-cover rounded"
                        />
                      )}
                      <div className="text-gray-700 font-medium mt-2">
                        {videoFile?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {(videoFile?.size / (1024 * 1024)).toFixed(2)} MB
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="modalVideoInput"
                          className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
                        >
                          Change Video
                        </label>
                        <input
                          id="modalVideoInput"
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={handleVideoFileChange}
                        />
                      </div>
                    </div>

                    <div className="w-1/2">
                      <Form form={videoUploadForm} layout="vertical">
                        <Form.Item
                          label="Title (English)"
                          name="title"
                          rules={[{ required: true, message: "Please enter title in English" }]}
                        >
                          <Input placeholder="Enter title in English" />
                        </Form.Item>


                        <Form.Item
                          label="Title (Hindi)"
                          name="titleLng"
                          rules={[{ required: true, message: "Please enter title in Hindi" }]}
                          validateStatus={!isHindiValid ? "error" : ""}
                          help={!isHindiValid ? "Only Hindi characters are allowed." : ""}
                        >
                          <Input
                            placeholder="हिंदी में शीर्षक दर्ज करें"
                            onChange={handleTitleChange}
                          />
                        </Form.Item>

                        {/* <Form.Item
                          label="Alt Text"
                          name="altText"
                          rules={[{ required: true, message: "Please enter alt text" }]}
                        >
                          <Input placeholder="Enter alt text for video" />
                        </Form.Item> */}
                      </Form>

                      <div className="flex gap-3">
                        <button
                          onClick={handleVideoUpload}
                          className="btn"
                          disabled={isVideoUploading}
                        >
                          {isVideoUploading ? <Spin indicator={whiteLoaderIcon} /> : 'Save'}
                        </button>
                      </div>
                    </div>
                  </div>
                </Modal>

              </>
            )}

            {/* Search & Add Button */}
            <div className="flex justify-between items-center my-4">
              <Input
                placeholder="Search here"
                className="w-full lg:w-1/4 rounded-md"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onPressEnter={handleSearch}
                onClear={handleClear}
                allowClear
              />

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
                current: page,
                pageSize: pageSize,
                total: totalRecords,  // ✅ Fix: Use `paginationInfo.total`
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,  // ✅ Add this line

                onChange: (newPage, newSize) => {
                  setData([]);

                  setPage(newPage);
                  setPageSize(newSize);
                  if (tableTopRef.current) {
                    tableTopRef.current.scrollIntoView({ behavior: "smooth" });
                  }
                  else {
                    // Fallback
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
            />

          </div>


          <Drawer
            placement="right"
            width="50%"
            onClose={handleDrawerClose}
            open={isDrawerVisible}
            maskClosable={false}
          >
            <Form
              form={form}
              layout="vertical"
            >

              <div className="grid grid-cols-2 gap-4">
                <Form.Item
                  label="Title (English)"
                  name="title"
                  rules={[{ required: true, message: "Please enter title in English" }]}
                >
                  <Input placeholder="Enter title in English" />
                </Form.Item>

                <Form.Item
                  label="Title (Hindi)"
                  name="titleLng"
                  rules={[{ required: true, message: "Please enter title in Hindi" }]}
                >
                  <Input placeholder="हिंदी में शीर्षक दर्ज करें" />
                </Form.Item>

              </div>

              <div className="grid grid-cols-2 gap-4">


                <div className="flex-flex-col" >

                  <Form.Item
                    name="status"
                    label="Status"
                    className="font-semibold text-grey-500"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </div>

                <Form.Item
                  label="Description"
                  name="description"
                >
                  <Input.TextArea rows={4} placeholder="Enter description" />
                </Form.Item>

              </div>


              {/* 🟢 Submit & Cancel Buttons */}
              <Form.Item>
                <button className="btn" onClick={handleSave}>Save</button>
              </Form.Item>
            </Form>
          </Drawer>
        </div >
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  )
}
