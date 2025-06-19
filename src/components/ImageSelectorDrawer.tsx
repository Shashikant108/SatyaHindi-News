
// import React, { useEffect, useState } from "react";
// import {
//     Drawer,
//     Input,
//     Pagination,
//     Modal,
//     Form,
//     message,
//     Spin,
// } from "antd";
// import { PlusOutlined, SearchOutlined, InboxOutlined, LoadingOutlined } from "@ant-design/icons";
// import featuredFetch from "../utils/featured-fetch";
// import { ApiResult } from "../utils/api-common";
// import { createQueryString } from "../utils/helpers";

// interface ImageSelectorDrawerProps {
//     open: boolean;
//     onClose: () => void;
//     onImageSelect: (url: string) => void;
//     imageType?: string;
// }

// const ImageSelectorDrawer: React.FC<ImageSelectorDrawerProps> = ({
//     open,
//     onClose,
//     onImageSelect,
//     imageType,
// }) => {
//     const [imageList, setImageList] = useState<any[]>([]);
//     const [imageQuery, setImageQuery] = useState("");
//     const [imageSearch, setImageSearch] = useState("");

//     const [imagePage, setImgPage] = useState(1);
//     const [imgPerPage, setImgPerPage] = useState(51);
//     const [totalImages, setTotalImages] = useState(0);
//     const [loading, setLoading] = useState(false); // Loading state

//     const [uploadModalVisible, setUploadModalVisible] = useState(false);
//     const [selectedFile, setSelectedFile] = useState<File | null>(null);
//     const [filePreview, setFilePreview] = useState<string>("");
//     const [isUploading, setIsUploading] = useState(false);
//     const [uploadForm] = Form.useForm();

//     const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;
//     const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;



//     const handleImageSearch = () => {
//         setImageSearch(imageQuery);
//         setImgPage(1)
//     };
//     const handleImageClear = () => {
//         setImageQuery("");
//         setImageSearch("");
//         setImgPage(1);
//     };
//     const fetchImages = async () => {
//         try {
//             setLoading(true); // Start loading

//             setImageList([])
//             setTotalImages(0)
//             const query = createQueryString({
//                 page: imagePage,
//                 recPerPage: imgPerPage,
//                 q: imageSearch,
//                 fileType: "image"
//             });

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `media/list?${query}`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             if (response?.status === 1 && response?.payload?.data?.length > 0) {
//                 setImageList(response.payload.data); // ✅ Store full media object (not just title)
//                 setTotalImages(response.payload.paginationInfo?.total || 0);

//             } 
//         } catch (err: any) {
//             // message.error(err);
//         } finally {
//             setLoading(false); // End loading
//         }
//     };
//     useEffect(() => {
//         if (open) fetchImages();
//     }, [open, imagePage, imageSearch]);



//     const handleFileForPreview = (file: File) => {
//         if (!file.type.startsWith("image/")) {
//             message.error("Only image files are allowed!");
//             return;
//         }

//         const objectUrl = URL.createObjectURL(file);
//         const img = new Image();

//         img.onload = () => {
//             const width = img.width;
//             const height = img.height;
//             const aspectRatio = width / height;
//             if (imageType) {
//                 if (width < 300 || height < 300 || Math.abs(aspectRatio - 1) > 0.01) {
//                     message.error("Image must be at least 300x300px and have an aspect ratio of 1:1.");
//                     URL.revokeObjectURL(objectUrl);
//                     return;
//                 }
//             } else {
//                 if ((width < 534 || height < 300) || (aspectRatio < 1.71 || aspectRatio > 1.79)) {
//                     message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
//                     URL.revokeObjectURL(objectUrl); // cleanup
//                     return;
//                 }
//             }

//             // ✅ Valid image
//             setSelectedFile(file);
//             setFilePreview(objectUrl);
//             setUploadModalVisible(true);
//         };

//         img.onerror = () => {
//             message.error("Invalid image file.");
//             URL.revokeObjectURL(objectUrl);
//         };

//         img.src = objectUrl;
//     };


//     const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         if (e.target.files && e.target.files.length > 0) {
//             handleFileForPreview(e.target.files[0]);
//             e.target.value = "";
//         }
//     };

//     const handleUpload = async () => {
//         try {
//             const values = await uploadForm.validateFields();
//             if (!selectedFile) {
//                 message.error("No file selected!");
//                 return;
//             }

//             setIsUploading(true);
//             const token = localStorage.getItem("CMS_TOKEN");
//             const formData = new FormData();
//             formData.append("file", selectedFile);
//             if (imageType) formData.append("imageType", imageType);
//             formData.append("mediaTitle", values.title);
//             formData.append("mediaTitleLng", values.titleLng);
//             formData.append("altText", values.altText || "");
//             formData.append("fileType", "1");

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `media/upload/image`,
//                 init: {
//                     method: "POST",
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         source: "web-admin",
//                     },
//                     body: formData,
//                 },
//             });

//             if (response && response.status === 1) {
//                 message.success(response.message || "Image uploaded successfully!");
//                 onImageSelect(response.payload.filePath);
//                 handleUploadModalClose();
//                 fetchImages();
//                 onClose();
//             } else {
//                 message.error(response?.message || "File upload failed.");
//             }
//         } catch (error: any) {
//             message.error(error || "Error uploading image");
//         } finally {
//             setIsUploading(false);
//             if (filePreview) URL.revokeObjectURL(filePreview);
//         }
//     };

//     const handleUploadModalClose = () => {
//         setUploadModalVisible(false);
//         if (filePreview) {
//             URL.revokeObjectURL(filePreview);
//             setFilePreview("");
//         }
//         setSelectedFile(null);
//         uploadForm.resetFields();
//     };



//     const [isHindiValid, setIsHindiValid] = useState(true);

//     // allowed charter
//     // Hindi consonants (क, ख, ग... ह)
//     // Hindi vowels (अ, आ, इ, ई... औ)
//     // Matras (ा, ि, ी... ौ)
//     // Special Hindi signs (ं, ः, ँ)
//     // Nukta (़), Chandrabindu
//     // Space ( )
//     const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const value = e.target.value;
//         const hindiRegex = /^[\u0900-\u097F\s]+$/;

//         if (value === "" || hindiRegex.test(value)) {
//             setIsHindiValid(true);
//         } else {
//             setIsHindiValid(false);
//             message.error("Please enter only Hindi characters.");
//         }
//     };


//     return (
//         <Drawer
//             width="50%"
//             placement="right"
//             open={open}
//             onClose={() => {
//                 onClose();
//                 handleImageClear();
//             }}
//             maskClosable={false}
//         >
//             <div
//                 className="p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200"
//                 onDragOver={(e) => e.preventDefault()}
//                 onDrop={(e) => {
//                     e.preventDefault();
//                     const files = e.dataTransfer.files;
//                     if (files.length > 0) {
//                         handleFileForPreview(files[0]);
//                     }
//                 }}
//             >
//                 <div className="flex flex-col items-center justify-center">
//                     <InboxOutlined className="text-4xl text-red-500" />
//                     <p className="text-lg font-medium text-gray-700">
//                         Drag & drop image here or click to select
//                     </p>
//                 </div>
//                 <div className="mt-4 flex justify-center">
//                     <label
//                         htmlFor="fileInput"
//                         className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
//                     >
//                         <PlusOutlined className="mr-2" /> Upload Image
//                     </label>
//                     <input
//                         id="fileInput"
//                         type="file"
//                         accept="image/*"
//                         className="hidden"
//                         onChange={handleFileChange}
//                     />
//                 </div>
//             </div>

//             <Modal
//                 title="Upload Image"
//                 open={uploadModalVisible}
//                 onCancel={handleUploadModalClose}
//                 width={800}
//                 footer={null}
//             >
//                 <div className="flex gap-6">
//                     <div className="w-1/2">
//                         {filePreview && (
//                             <div className="border rounded-md p-2 relative">
//                                 <img
//                                     src={filePreview}
//                                     alt="Preview"
//                                     className="w-full h-auto max-h-64 object-contain"
//                                 />
//                                 <div className="mt-2 text-sm text-gray-500">
//                                     {selectedFile?.name}
//                                 </div>
//                                 <div className="mt-4">
//                                     <label
//                                         htmlFor="modalFileInput"
//                                         className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
//                                     >
//                                         Change Image
//                                     </label>
//                                     <input
//                                         id="modalFileInput"
//                                         type="file"
//                                         accept="image/*"
//                                         className="hidden"
//                                         onChange={handleFileChange}
//                                     />
//                                 </div>
//                             </div>
//                         )}
//                     </div>
//                     <div className="w-1/2">
//                         <Form form={uploadForm} layout="vertical">
//                             <Form.Item
//                                 label="Title (English)"
//                                 name="title"
//                                 rules={[{ required: true, message: "Please enter title in English" }]}
//                             >
//                                 <Input placeholder="Enter title in English" />
//                             </Form.Item>
//                             {/* <Form.Item
//                                 label="Title (Hindi)"
//                                 name="titleLng"
//                                 rules={[{ required: true, message: "Please enter title in Hindi" }]}
//                             >
//                                 <Input placeholder="हिंदी में शीर्षक दर्ज करें" />
//                             </Form.Item> */}

//                             <Form.Item
//                                 label="Title (Hindi)"
//                                 name="titleLng"
//                                 rules={[{ required: true, message: "Please enter title in Hindi" }]}
//                                 validateStatus={!isHindiValid ? "error" : ""}
//                                 help={!isHindiValid ? "Only Hindi characters are allowed." : ""}
//                             >
//                                 <Input
//                                     placeholder="हिंदी में शीर्षक दर्ज करें"
//                                     onChange={handleTitleChange}
//                                 />
//                             </Form.Item>
//                             <Form.Item
//                                 label="Alt Text"
//                                 name="altText"
//                                 rules={[{ required: true, message: "Please enter alt Text" }]}
//                             >
//                                 <Input placeholder="Enter alt text for image" />
//                             </Form.Item>
//                         </Form>
//                         <div className="flex gap-3">
//                             <button
//                                 onClick={handleUpload}
//                                 className="btn"
//                                 disabled={isUploading}
//                             >
//                                 {isUploading ? <Spin indicator={whiteLoaderIcon} /> : "Save"}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </Modal>

//             <div className="mt-10">



//                 <Input
//                     placeholder="Search here"
//                     className="w-1/3  rounded-md"
//                     prefix={<SearchOutlined />}
//                     value={imageQuery}
//                     onChange={(e) => setImageQuery(e.target.value)}
//                     onPressEnter={handleImageSearch}
//                     onClear={handleImageClear}
//                     allowClear
//                 />
//                 <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px] lg:auto-rows-[140px]">

//                     {loading ? (
//                         <div className="flex items-center justify-center h-40">
//                             <Spin indicator={redLoaderIcon} tip="Loading images..." />
//                         </div>
//                     ) :
//                         imageList.length > 0 ? (
//                             imageList.map((image, index) => (
//                                 <div
//                                     key={index}
//                                     className="relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer"
//                                     onClick={() => {
//                                         onImageSelect(image.filePath);
//                                         onClose();
//                                     }}
//                                 >
//                                     <img
//                                         src={image.filePath}
//                                         alt={image.title || `Uploaded-${index}`}
//                                         className="w-full h-full object-cover"
//                                     />
//                                 </div>
//                             ))
//                         ) : (
//                             <p className="text-gray-500 col-span-3 text-center">No images found</p>
//                         )}


//                 </div>
//                 {totalImages > imgPerPage && (
//                     <div className="mt-5 flex justify-center">
//                         <Pagination
//                             current={imagePage}
//                             pageSize={imgPerPage}
//                             total={totalImages}
//                             onChange={(page, size) => {
//                                 setImgPage(page);
//                                 setImgPerPage(size);
//                             }}
//                             showSizeChanger={false}
//                         />
//                     </div>
//                 )}
//             </div>
//         </Drawer>
//     );
// };

// export default ImageSelectorDrawer;




import React, { useEffect, useState } from "react";
import {
  Drawer,
  Input,
  Pagination,
  Modal,
  Form,
  message,
  Spin,
  Checkbox,
} from "antd";
import { PlusOutlined, SearchOutlined, InboxOutlined, LoadingOutlined } from "@ant-design/icons";
import featuredFetch from "../utils/featured-fetch";
import { ApiResult } from "../utils/api-common";
import { createQueryString } from "../utils/helpers";

interface ImageSelectorDrawerProps {
  open: boolean;
  onClose: () => void;
  onImageSelect: (url: any | any[]) => void;
  imageType?: string;
  multiple?: boolean;
  selectedImages?: string[];
  setSelectedImages?: (images: string[]) => void;
}

const ImageSelectorDrawer: React.FC<ImageSelectorDrawerProps> = ({
  open,
  onClose,
  onImageSelect,
  imageType,
  multiple = false,
  selectedImages = [],
  setSelectedImages = () => {},
}) => {
  const [imageList, setImageList] = useState<any[]>([]);
  const [imageQuery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");
  const [imagePage, setImgPage] = useState(1);
  const [imgPerPage, setImgPerPage] = useState(51);
  const [totalImages, setTotalImages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadForm] = Form.useForm();
  const [checkedImages, setCheckedImages] = useState<Record<string, boolean>>({});
  const [isHindiValid, setIsHindiValid] = useState(true);

  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;

  useEffect(() => {
    if (open && multiple) {
      const initialChecked = selectedImages.reduce((acc, img) => {
        acc[img] = true;
        return acc;
      }, {} as Record<string, boolean>);
      setCheckedImages(initialChecked);
    }
  }, [open, selectedImages, multiple]);

  const fetchImages = async () => {
    try {
      setLoading(true);
      setImageList([]);
      setTotalImages(0);
      const query = createQueryString({
        page: imagePage,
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

      if (response?.status === 1 && response?.payload?.data?.length > 0) {
        setImageList(response.payload.data);
        setTotalImages(response.payload.paginationInfo?.total || 0);
      }
    } catch (err: any) {
      message.error(err.message || "Error fetching images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchImages();
    }
  }, [open, imagePage, imageSearch]);

  const handleImageSearch = () => {
    setImageSearch(imageQuery);
    setImgPage(1);
  };

  const handleImageClear = () => {
    setImageQuery("");
    setImageSearch("");
    setImgPage(1);
  };

  const handleFileForPreview = (file: File) => {
    if (!file.type.startsWith("image/")) {
      message.error("Only image files are allowed!");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const width = img.width;
      const height = img.height;
      const aspectRatio = width / height;
      
      if (imageType) {
        if (width < 300 || height < 300 || Math.abs(aspectRatio - 1) > 0.01) {
          message.error("Image must be at least 300x300px and have an aspect ratio of 1:1.");
          URL.revokeObjectURL(objectUrl);
          return;
        }
      } else {
        if ((width < 534 || height < 300) || (aspectRatio < 1.71 || aspectRatio > 1.79)) {
          message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
          URL.revokeObjectURL(objectUrl);
          return;
        }
      }

      setSelectedFile(file);
      setFilePreview(objectUrl);
      setUploadModalVisible(true);
    };

    img.onerror = () => {
      message.error("Invalid image file.");
      URL.revokeObjectURL(objectUrl);
    };

    img.src = objectUrl;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileForPreview(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleUpload = async () => {
    try {
      const values = await uploadForm.validateFields();
      if (!selectedFile) {
        message.error("No file selected!");
        return;
      }

      setIsUploading(true);
      const token = localStorage.getItem("CMS_TOKEN");
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (imageType) formData.append("imageType", imageType);
      formData.append("mediaTitle", values.title);
      formData.append("mediaTitleLng", values.titleLng);
      formData.append("altText", values.altText || "");
      formData.append("fileType", "1");

      const response = await featuredFetch<ApiResult<any>>({
        input: `media/upload/image`,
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
        message.success(response.message || "Image uploaded successfully!");
        if (multiple) {
          const newImagePath = response.payload.filePath;
          const newSelected = [...selectedImages, newImagePath];
          setSelectedImages(newSelected);
          setCheckedImages(prev => ({ ...prev, [newImagePath]: true }));
        } else {
          onImageSelect(response.payload.filePath);
          onClose();
        }
        handleUploadModalClose();
        fetchImages();
      } else {
        message.error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      message.error(error.message || "Error uploading image");
    } finally {
      setIsUploading(false);
      if (filePreview) URL.revokeObjectURL(filePreview);
    }
  };

  const handleUploadModalClose = () => {
    setUploadModalVisible(false);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview("");
    }
    setSelectedFile(null);
    uploadForm.resetFields();
  };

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

  const handleImageClick = (imagePath: string) => {
    if (multiple) {
      const newChecked = {
        ...checkedImages,
        [imagePath]: !checkedImages[imagePath]
      };
      setCheckedImages(newChecked);
      
      const newSelected = Object.keys(newChecked).filter(url => newChecked[url]);
      setSelectedImages(newSelected);
    } else {
      onImageSelect(imagePath);
      onClose();
    }
  };

  // const handleClearAll = () => {
  //   setCheckedImages({});
  //   setSelectedImages([]);
  // };

//   const confirmMultipleSelection = () => {
//     if (selectedImages.length === 0) {
//       message.warning("Please select at least one image");
//       return;
//     }
//     onImageSelect(selectedImages);
//     onClose();
//   };

  return (
    <Drawer
      width="50%"
      placement="right"
      open={open}
      onClose={onClose}
      maskClosable={false}
    //   extra={multiple && selectedImages.length > 0 && (
    //     <button
    //       className="btn2"
    //       onClick={confirmMultipleSelection}
    //     >
    //       Confirm Selected {selectedImages.length} Images
    //     </button>
    //   )}
    >
      <div
        className="p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = e.dataTransfer.files;
          if (files.length > 0) {
            handleFileForPreview(files[0]);
          }
        }}
      >
        <div className="flex flex-col items-center justify-center">
          <InboxOutlined className="text-4xl text-red-500" />
          <p className="text-lg font-medium text-gray-700">
            Drag & drop image here or click to select
          </p>
        </div>
        <div className="mt-4 flex justify-center">
          <label
            htmlFor="fileInput"
            className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
          >
            <PlusOutlined className="mr-2" /> Upload Image
          </label>
          <input
            id="fileInput"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      <Modal
        title="Upload Image"
        open={uploadModalVisible}
        onCancel={handleUploadModalClose}
        width={800}
        footer={null}
      >
        <div className="flex gap-6">
          <div className="w-1/2">
            {filePreview && (
              <div className="border rounded-md p-2 relative">
                <img
                  src={filePreview}
                  alt="Preview"
                  className="w-full h-auto max-h-64 object-contain"
                />
                <div className="mt-2 text-sm text-gray-500">
                  {selectedFile?.name}
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="modalFileInput"
                    className="flex justify-center px-4 py-1 border border-gray-400 text-gray-800 rounded cursor-pointer hover:border-gray-700"
                  >
                    Change Image
                  </label>
                  <input
                    id="modalFileInput"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="w-1/2">
            <Form form={uploadForm} layout="vertical">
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
              <Form.Item
                label="Alt Text"
                name="altText"
                rules={[{ required: true, message: "Please enter alt Text" }]}
              >
                <Input placeholder="Enter alt text for image" />
              </Form.Item>
            </Form>
            <div className="flex gap-3">
              <button
                onClick={handleUpload}
                className="btn"
                disabled={isUploading}
              >
                {isUploading ? <Spin indicator={whiteLoaderIcon} /> : "Save"}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <div className="mt-10">
        <Input
          placeholder="Search here"
          className="w-1/3 rounded-md"
          prefix={<SearchOutlined />}
          value={imageQuery}
          onChange={(e) => setImageQuery(e.target.value)}
          onPressEnter={handleImageSearch}
          onClear={handleImageClear}
          allowClear
        />
        <div className="space-y-4">
          {/* {multiple && selectedImages.length > 0 && (
            <div className="bg-gray-100 my-5 p-3 rounded-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-medium">
                  Selected Images ({selectedImages.length})
                </h3>
                <button
                  onClick={handleClearAll}
                  className="text-xs btn2"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-4">
                {selectedImages.map((imagePath) => (
                  <div key={imagePath} className="relative">
                    <img
                      src={imagePath}
                      alt="Selected preview"
                      className="w-20 h-16 object-cover rounded border border-gray-300"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleImageClick(imagePath);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )} */}

          <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[120px] lg:auto-rows-[140px]">
            {loading ? (
              <div className="flex items-center justify-center h-40 col-span-3">
                <Spin indicator={redLoaderIcon} tip="Loading images..." />
              </div>
            ) : imageList.length > 0 ? (
              imageList.map((image, index) => (
                <div
                  key={index}
                  className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer ${
                    checkedImages[image.filePath] ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => handleImageClick(image.filePath)}
                >
                  {multiple && (
                    <Checkbox
                      className="absolute top-2 left-2 z-10"
                      checked={checkedImages[image.filePath] || false}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleImageClick(image.filePath);
                      }}
                    />
                  )}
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
        </div>

        {totalImages > imgPerPage && (
          <div className="mt-5 flex justify-center">
            <Pagination
              current={imagePage}
              pageSize={imgPerPage}
              total={totalImages}
              onChange={(page, size) => {
                setImgPage(page);
                setImgPerPage(size);
              }}
              showSizeChanger={false}
            />
          </div>
        )}
      </div>
    </Drawer>
  );
};

export default ImageSelectorDrawer;