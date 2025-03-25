
// import { Form, Input, Select, Checkbox, Dropdown, Menu, message, Drawer, Spin, Table, Tooltip, Pagination, DatePicker, } from 'antd';
// import { InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';
// import { IoIosArrowDown, IoMdEye } from 'react-icons/io';
// import { useCallback, useEffect, useState } from 'react';
// import { AiOutlineFileImage, AiOutlineVideoCamera, AiOutlineLink, AiOutlineTwitter, AiOutlineInstagram, AiOutlineHighlight, AiOutlineBarChart } from "react-icons/ai";
// import { FaFacebookF } from "react-icons/fa";
// import { ImMagicWand } from "react-icons/im";
// import { GrBlockQuote } from "react-icons/gr";
// import { MdMoreVert, MdOutlineAutoStories, MdOutlineNewspaper, MdOutlineCategory, MdDeleteForever, MdOutlineDeleteForever } from "react-icons/md";
// import { PiParagraph, PiSoundcloudLogo } from "react-icons/pi";
// import { IoIosAttach } from "react-icons/io";
// import featuredFetch from '../../../utils/featured-fetch';
// import { ApiResult } from '../../../utils/api-common';
// import { v4 as uuidv4 } from "uuid"; // ✅ Unique ID Generator
// import { FacebookEmbed, InstagramEmbed, XEmbed } from 'react-social-media-embed';
// import { createQueryString } from '../../../utils/helpers';
// import { ColumnsType } from 'antd/es/table';
// import { Link, useLocation, useNavigate } from 'react-router-dom';
// import { debounce } from 'lodash';

// import moment from "moment";

// interface Article {
//   ID: string;
//   title: string;
//   titleLng: string;
//   category: string;
//   author: string;
//   status: string;
//   lastModifiedOn: string;
//   categoryName: string;
//   categoryNameLng: string;
//   writerName: string;
//   storyType: string
//   publishedDate: string
//   draftedDate: string
//   scheduleDate: string

// }

// export default function EditPost() {

//   const iconsMap: any = {
//     PiParagraph,
//     IoIosAttach,
//     AiOutlineFileImage,
//     AiOutlineVideoCamera,
//     PiSoundcloudLogo,
//     AiOutlineLink,
//     FaFacebookF,
//     AiOutlineTwitter,
//     AiOutlineInstagram,
//     ImMagicWand,
//     GrBlockQuote,
//     AiOutlineHighlight,
//     MdMoreVert,
//     MdOutlineAutoStories,
//     MdOutlineNewspaper,
//     MdOutlineCategory,
//     AiOutlineBarChart,
//   };
//   const [imageUrl, setImageUrl] = useState<string | null>(null);
//   const [browseUrl, setBrowseUrl] = useState<string | null>(null);
//   const [blockQuoteUrl, setBlockQuoteUrl] = useState<string | null>(null);

//   const navigate = useNavigate()

//   const [form] = Form.useForm();
//   const [menuItems, setMenuItems] = useState<any | null>(null);
//   const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
//   const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; primaryCategoryNameHindi: string; }[]>([]);
//   const [reporter, setReporter] = useState<{ reporterID: number; reporterName: string; reporterNameHindi: string; }[]>([]);
//   const [tranlator, setTranlator] = useState<{ tranlatorID: number; tranlatorName: string; tranlatorNameHindi: string; }[]>([]);
//   const [secondaryCategory, setSecondaryCategory] = useState([]);
//   const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);
//   const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
//   const [selectedFields, setSelectedFields] = useState<any[]>([]); // Multiple fields
//   const [openSubmenus, setOpenSubmenus] = useState<Record<string, string | null>>({});
//   const [open, setOpen] = useState(false);
//   const [selectedStoryType, setSelectedStoryType] = useState(null);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [totalRecords, setTotalRecords] = useState<number>(0);
//   const [data, setData] = useState<Article[]>([]);
//   const [loading, setLoading] = useState<boolean>(false);
//   const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
//   const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;

//   const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
//   const [writers, setWriters] = useState([]); // API fetched options
//   const [selectedWriters, setSelectedWriters] = useState([]); // User selected values
//   const [searchText, setSearchText] = useState(""); // Track input text
//   const [imageList, setImageList] = useState<string[]>([]);
//   const [totalImages, setTotalImages] = useState(0); // Total 
//   const [imgPerPage, setImgPerPage] = useState(51);
//   const [selectedSecondaryCategories, setSelectedSecondaryCategories] = useState<number[]>([]);
//   const [isUploading, setIsUploading] = useState(false); // ✅ Upload state
//   const [activeBrowse, setActiveBrowse] = useState(false);

//   const [activeFieldId, setActiveFieldId] = useState(null);
//   const [activeBlockQuote, setActiveBlockQuote] = useState(false);
//   const [activeBlockQuoteFieldId, setActiveBlockQuoteFieldId] = useState(null);

//   const [existingArticleDetails, setExistingArticleDetails] = useState<any>(null);
//   const [isPublished, setIsPublished] = useState<boolean>(false);
//   const [leadVideoURL, setLeadVideoURL] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const recPerPage = 16;
//   const [publishTime, setPublishTime] = useState<moment.Moment | null>(null); // State for storing selected date


//   const location = useLocation();
//   // const searchParams = new URLSearchParams(location.search);
//   // const selectedStory.ID = searchParams.get("Id");

//   const selectedStory = location.state?.selectedStory;

//   const [selectedPrimaryCategory, setSelectedPrimaryCategory] = useState(null);


//   const handleRowSelection = (id: string) => {
//     setSelectedRowIds((prevSelected) =>
//       prevSelected.includes(id)
//         ? prevSelected.filter((selectedId) => selectedId !== id) // ❌ Remove if already selected
//         : [...prevSelected, id] // ✅ Add if not selected
//     );
//   };

//   const [imagequery, setImageQuery] = useState("");
//   const [imageSearch, setImageSearch] = useState("");

//   const handleDateChange = (date: moment.Moment | null) => {
//     setPublishTime(date);
//   };



//   const [query, setQuery] = useState("");
//   const handleSearch = () => {
//     setSearch(query);
//   };
//   const handleClear = () => {
//     setQuery("");
//     setSearch("");
//   };


//   // export default function SocialEmbed({ url }) {
//   // const [Embed, setEmbed] = useState(null);
//   // const [socialKey, setSocialKey] = useState(null);

//   // useEffect(() => {
//   //     // ✅ Ensure import only runs on the client
//   //     import("react-social-media-embed").then((mod: any) => {
//   //       if (socialKey === "twitter") {
//   //         setEmbed(() => mod.XEmbed);
//   //       } else if (socialKey === "instagram") {
//   //         setEmbed(() => mod.InstagramEmbed);
//   //       } else {
//   //         setEmbed(null);
//   //       }
//   //     });

//   // }, [socialKey]);


//   const handleImageSearch = () => {
//     setImageSearch(imagequery);
//   };
//   const handleImageClear = () => {
//     setImageQuery("");
//     setImageSearch("");
//   };



//   const fetchImages = async (page = 1) => {
//     try {
//       setImageList([])
//       setTotalImages(0)
//       setLoading(true);

//       const query = createQueryString({
//         page,
//         recPerPage: imgPerPage,
//         q: imageSearch,
//         fileType: "image"

//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `media/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response?.status === 1 && response?.payload?.data) {
//         setImageList(response.payload.data); // ✅ Store full media object (not just title)
//         setTotalImages(response.payload.paginationInfo?.total || 0);

//       } else {
//         message.error(response?.message || "Failed to load images");
//       }
//     } catch (err: any) {
//       // message.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSecondaryCategoryChange = (checkedValues: any) => {
//     setSelectedSecondaryCategories(checkedValues); // ✅ Selected values ko state mein store karein
//     form.setFieldsValue({ secondaryCategory: checkedValues }); // ✅ Form field update karein
//   };



//   const isSoundCloud = (url: string) => url.includes("soundcloud.com");



//   const addField = (key: string, label: string, parentId?: string) => {
//     const newFieldId = uuidv4(); // ✅ Ek hi UUID generate karo
//     const newField = { id: newFieldId, key, label, menu: [...menuItems] };

//     setSelectedFields((prevFields) => {
//       if (parentId) {
//         const parentIndex = prevFields.findIndex((field) => field.id === parentId);
//         if (parentIndex !== -1) {
//           return [
//             ...prevFields.slice(0, parentIndex + 1), // ✅ Parent tak ka data
//             newField, // ✅ Parent ke just niche insert karo
//             ...prevFields.slice(parentIndex + 1), // ✅ Baaki fields maintain rakho
//           ];
//         }
//       }

//       return [newField, ...prevFields];
//     });

//     // ✅ Yahi ID submenu ke liye use karo
//     setOpenSubmenus((prev) => ({ ...prev, [newFieldId]: null }));
//   };

//   const removeField = (id: string) => {
//     setSelectedFields((prevFields) => prevFields.filter((field) => field.id !== id));

//     // Submenu bhi remove karna zaroori hai
//     setOpenSubmenus((prev) => {
//       const updated = { ...prev };
//       delete updated[id];
//       return updated;
//     });
//   };


//   const toggleSubmenu = (fieldId: string, label: string | null) => {
//     setOpenSubmenus((prev) => ({
//       ...prev,
//       [fieldId]: prev[fieldId] === label ? null : label,
//     }));
//   };


//   const addReporter = () => {
//     setReporters([...reporters, { id: Date.now(), reporter: "", contributionAmount: "" }]);
//   };

//   const removeReporter = (id: number) => {
//     if (reporters.length > 1) {
//       setReporters(reporters.filter((rep) => rep.id !== id));
//     }
//   };


//   const isYouTube = (url: string) =>
//     url.includes("youtube.com") || url.includes("youtu.be");
//   const getEmbedUrl = (url: string) => {
//     if (isYouTube(url)) {
//       const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
//       return `https://www.youtube.com/embed/${videoId}`;
//     }
//     return url;
//   };


//   const handleDragEnter = (e: React.DragEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//   };

//   const handleDragLeave = (e: React.DragEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     e.stopPropagation();

//     const files = e.dataTransfer.files;
//     if (files.length > 0) {
//       handleFiles(files);
//     }
//   };

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = e.target.files;
//     if (files && files.length > 0) {
//       handleFiles(files);
//     }
//   };

//   const handleFiles = async (files: FileList) => {
//     const selectedFile = files[0];

//     const img = new Image();
//     const objectUrl = URL.createObjectURL(selectedFile);
//     img.src = objectUrl;

//     img.onload = async () => {
//       const width = img.width;
//       const height = img.height;
//       const aspectRatio = width / height;

//       if (width < 534 || height < 300 || aspectRatio < 1.71 || aspectRatio > 1.79) {
//         message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
//         URL.revokeObjectURL(objectUrl); // ✅ Prevent memory leak
//         return;
//       }
//       if (activeBrowse) {
//         setBrowseUrl(objectUrl)

//       } else if (activeBlockQuote) {
//         setBlockQuoteUrl(objectUrl)
//       }

//       else {
//         setImageUrl(objectUrl); // ✅ Show temporary preview before upload
//       }
//       setIsUploading(true);

//       try {
//         await uploadImage(selectedFile); // ✅ Upload image
//         message.success("Image uploaded successfully!");
//         fetchImages()
//       } catch (error: any) {
//         message.error(error.message || "Image upload failed.");
//       } finally {
//         setIsUploading(false); // ✅ Hide "Uploading..." message
//         URL.revokeObjectURL(objectUrl); // ✅ Clean up memory
//       }
//     };

//     img.onerror = () => {
//       alert("Invalid image file.");
//       URL.revokeObjectURL(objectUrl); // ✅ Cleanup
//     };
//   };

//   const uploadImage = async (file: File) => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");
//       const formData = new FormData();
//       formData.append("file", file);

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `media/upload/image`, // API URL
//         init: {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`, // ✅ No need for Content-Type with FormData
//             source: "web-admin",
//           },
//           body: formData, // ✅ Pass FormData directly
//         },
//       });

//       if (response && response.status === 1) {

//         if (activeBrowse) {
//           setBrowseUrl(response.payload.filePath)
//         }

//         else if (activeBlockQuote) {
//           setBlockQuoteUrl(response.payload.filePath)
//         }
//         else {
//           setImageUrl(response.payload.filePath);
//           form.setFieldValue("leadImage", response.payload.filePath)
//         }

//       } else {
//         throw new Error(response?.message || "File upload failed.");
//       }
//     } catch (error: any) {
//       throw new Error(error.message || "Error while uploading.");
//     }
//   };


//   useEffect(() => {
//     if (selectedFields.length > 0) {
//       const updatedFields = selectedFields.map((field: any) => ({
//         ...field,
//         menu: Array.isArray(menuItems) ? [...menuItems] : [],
//       }));


//       setSelectedFields(updatedFields);

//       const formValues: any = {};
//       updatedFields.forEach((item: any) => {
//         const key = `${item.key}-${item.id}`;
//         formValues[key] = item.value;
//         if (item.key === "image") {
//           setBrowseUrl(item.value)

//           if (item.caption) formValues[`caption-${item.id}`] = item.caption;
//         }
//         if (item.key === "blockquote") {
//           if (item.title) formValues[`title-${item.id}`] = item.title;
//           if (item.subTitle) formValues[`subTitle-${item.id}`] = item.subTitle;
//           if (item.image) formValues[`blockQuoteimage-${item.id}`] = item.image;

//         }
//         if (item.key === "relpost") {
//           if (item.relPostTitle) formValues[`relpost-${item.id}`] = item.relPostTitle;
//           // if (item.value) setSelectedRowIds(item.value)

//           if (item.value) {
//             const selectedIds = item.value.split(",").map((id: string) => id.trim());
//             setSelectedRowIds(selectedIds);
//           }
//         }
//       });

//       form.setFieldsValue(formValues);
//     }
//   }, [existingArticleDetails]);




//   const fetchArticleDetails = async () => {

//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/details`,
//         init: {
//           method: "GET",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//             source: "web-admin",
//           },
//         },
//       });


//       if (response && response.status === 1) {
//         setExistingArticleDetails(response.payload); // ✅ Store API data in state

//         const data = response.payload;
//         const { writerNames, editorIds, reporters } = data.author;
//         const { newsBody } = data;


//         if (editorIds?.length && writerNames) {
//           // Convert writerNames string to an array
//           const writerNamesArray = writerNames.split(",").map((name: string) => name.trim());

//           // Map editorIds to { label, value } objects
//           const prefilledWriters = editorIds.map((id: any, index: any) => ({
//             value: id,
//             label: writerNamesArray[index] || `Writer ${id}` // Fallback to ID if no name found
//           }));

//           form.setFieldsValue({ writers: prefilledWriters });

//           // Update selected writers state
//           setSelectedWriters(editorIds);
//         }


//         if (reporters?.length) {
//           const prefilledReporters = reporters.map((reporter: any) => ({
//             id: reporter.ID,
//             amount: reporter.amount
//           }));


//           // Set Form Fields for Reporters
//           prefilledReporters.forEach((rep: any, idx: number) => {
//             form.setFieldsValue({
//               [`reporter-${rep.id}-${idx}`]: rep.id,
//               [`contributionAmount-${rep.id}-${idx}`]: rep.amount
//             });
//           });

//           setReporters(prefilledReporters); // Update state to reflect UI changes
//         }



//         // ✅ API se selected categories ki IDs extract karein
//         const selectedCategoryIds = data.sCategories.map((cat: any) => cat.id);

//         // ✅ Form ko update karein
//         form.setFieldsValue({ secondaryCategory: selectedCategoryIds });
//         setSelectedSecondaryCategories(selectedCategoryIds);


//         const Fields = newsBody.map((item: any, index: any) => ({
//           id: `field-${index}`,
//           key: item.key,
//           value: item.val,
//           label: item.key,
//           image: item.image || "", // Image handle karna
//           caption: item.caption || "", // Caption handle karna
//           title: item.source?.title || "", // Source title handle karna
//           subTitle: item.source?.subTitle || "", // Source subtitle handle karna
//           relPostTitle: item.title || "", // Source title handle karna

//         }));

//         setSelectedFields(Fields || []);

//         form.setFieldsValue({
//           titleHindi: data.titleLng,
//           titleEnglish: data.title,
//           shortTitle: data.shortTitle,
//           description: data.description,
//           synopsis: data.synopsis,
//           storyType: data.story?.typeId,
//           primaryCategory: data.pCategory?.id,
//           translator: data.author.translatorId,
//           translatorAmount: data.financials.otherAmount,
//           photoCaption: data.media.heroImage.caption,
//           imageUrl: data.media.heroImage.src,
//           leadVideoURL: data.media.heroVideo.src,
//           timeLimit: data.miscellaneous.breakingTime

//         });
//         const v = data.timestamps.publishedOn === 0 || data.timestamps.publishedOn === null
//         setIsPublished(!v)
//         setImageUrl(data.media.heroImage.src)
//         setLeadVideoURL(data.media.heroVideo.src);
//         setSelectedStoryType(data.story?.typeId);
//         setImageUrl(data.media.heroImage.src)


//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   };


//   const handleMenuClick = async ({ key }: { key: string }) => {
//     if (key === "exit") {
//       await handleUnsetAccess()
//       navigate("/editorial/articles-news")
//       return;
//     }

//     try {
//       if (key === "save") {
//         await form.validateFields();
//         await handleSave();
//       }
//       if (key === "save_exit") {
//         const isSuccess = await handleSave();
//         if (isSuccess) {
//           await handleUnsetAccess()
//           navigate("/editorial/articles-news")
//         }
//         return;
//       }
//     } catch (error) {
//     }
//   };


//   const addHandler = (
//     <Menu onClick={handleMenuClick}>
//       <Menu.Item key="save">Save</Menu.Item>
//       <Menu.Item key="save_exit">Save & Exit</Menu.Item>
//       <Menu.Item key="exit">Exit</Menu.Item>
//     </Menu>
//   );



//   const handleSetAccess = async () => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/set/story-access`, // API URL
//         init: {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });


//     } catch (error: any) {
//       message.error(error);
//     }
//   }

//   useEffect(() => {
//     // Call immediately when component mounts
//     handleSetAccess();

//     // Set interval to call every 10 minutes
//     const intervalId = setInterval(() => {
//       handleSetAccess();
//     }, 600000); // 10 minutes

//     return () => clearInterval(intervalId); // Cleanup when component unmounts
//   }, []); // Empty dependency array to run only once when component mounts

//   const handleUnsetAccess = async () => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/unset/story-access`, // API URL
//         init: {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         // message.success(response.message || "Article Publish successfully.");
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   }


//   const handleSave = async () => {
//     try {

//       // Validate form fields
//       const values = await form.validateFields();

//       const token = localStorage.getItem("CMS_TOKEN");
//       if (!token) {
//         message.error(
//           "Authentication failed. Please log in again.",
//         );
//         return;
//       }



//       let editorIds = values.writers
//         ? values.writers.map((writer: any) => Number(writer.value))
//         : [];
//       let contributionAmounts = Object.keys(values)
//         .filter(key => key.startsWith("contributionAmount-"))
//         .map(key => Number(values[key]));

//       // Convert reporter IDs to an array
//       let reporterIds = Object.keys(values)
//         .filter(key => key.startsWith("reporter-"))
//         .map(key => Number(values[key]));

//       let newsBody: any = [];

//       let paragraphKeys = Object.keys(values).filter((key) =>
//         key.startsWith("paragraph-")
//       );

//       if (paragraphKeys.length) {
//         paragraphKeys.forEach((key) => {
//           newsBody.push({
//             key: "paragraph",
//             val: values[key],
//             html: values[key],
//           });
//         });
//       }

//       let ImageKeys = Object.keys(values).filter((key) =>
//         key.startsWith("image-")
//       );
//       if (ImageKeys.length) {
//         ImageKeys.forEach((key) => {

//           let fieldId = key.replace("image-", ""); // Extracting ID from key
//           newsBody.push({
//             key: "image",
//             val: values[key],
//             html: values[key],
//             caption: values[`caption-${fieldId}`]

//           });
//         });
//       }

//       let VideoKeys = Object.keys(values).filter((key) =>
//         key.startsWith("video-")
//       );
//       if (VideoKeys.length) {
//         VideoKeys.forEach((key) => {
//           let videoHtml = values[key]
//             ? `
//             <iframe width='200' height='113' src="${values[key]}" frameborder='0' allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' referrerpolicy='strict-origin-when-cross-origin' allowfullscreen title=''></iframe>`
//             : null;
//           newsBody.push({
//             key: "video",
//             val: values[key],
//             html: videoHtml,
//           });
//         });
//       }


//       let AudioKeys = Object.keys(values).filter((key) =>
//         key.startsWith("audio-")
//       );
//       if (AudioKeys.length) {
//         AudioKeys.forEach((key) => {
//           let audioHtml = values[key]
//             ? `<iframe width='100%' height='400' scrolling='no' frameborder='no' src='${values[key]}'></iframe>`
//             : null;
//           newsBody.push({
//             key: "audio",
//             val: values[key],
//             html: audioHtml,
//           });
//         });
//       }

//       let FacebookKeys = Object.keys(values).filter((key) => key.startsWith("facebook-"));
//       if (FacebookKeys.length) {
//         FacebookKeys.forEach((key) => {
//           let facebookHtml = values[key]
//             ? `<div class='fb-post' data-href='${values[key]}'></div>`
//             : null;

//           newsBody.push({
//             key: "facebook",
//             val: values[key],
//             html: facebookHtml,
//           });
//         });
//       }


//       // Handling Twitter posts
//       let TwitterKeys = Object.keys(values).filter((key) => key.startsWith("twitter-"));
//       if (TwitterKeys.length) {
//         TwitterKeys.forEach((key) => {
//           let twitterHtml = values[key]
//             ? `<p class='twitter-post' data-href='${values[key]}'></p>`
//             : null;

//           newsBody.push({
//             key: "twitter",
//             val: values[key],
//             html: twitterHtml,
//           });
//         });
//       }



//       // Handling Instagram posts
//       let InstagramKeys = Object.keys(values).filter((key) => key.startsWith("instagram-"));
//       if (InstagramKeys.length) {
//         InstagramKeys.forEach((key) => {
//           let instagramHtml = values[key]
//             ? `<a href='${values[key]}'>Instagram</a>`
//             : null;

//           newsBody.push({
//             key: "instagram",
//             val: values[key],
//             html: instagramHtml,
//           });
//         });
//       }


//       let BlockquoteKeys = Object.keys(values).filter((key) => key.startsWith("blockquote-"));

//       if (BlockquoteKeys.length) {
//         BlockquoteKeys.forEach((key) => {
//           let fieldId = key.replace("blockquote-", ""); // Extracting ID from key

//           newsBody.push({
//             key: "blockquote",
//             val: values[key] || "", // Blockquote text
//             html: values[key] || "",
//             image: values[`blockQuoteimage-${fieldId}`] || "", // Get the image for this blockquote
//             source: {
//               title: values[`title-${fieldId}`] || "", // Get title specific to this blockquote
//               subTitle: values[`subTitle-${fieldId}`] || "", // Get subtitle specific to this blockquote
//             },
//           });
//         });
//       }


//       // Handling Highlight
//       let HighlightKeys = Object.keys(values).filter((key) => key.startsWith("highlight-"));
//       if (HighlightKeys.length) {
//         HighlightKeys.forEach((key) => {
//           let highlightHtml = values[key] ? `<p>${values[key]}</p>` : null;
//           newsBody.push({
//             key: "highlight",
//             val: values[key],
//             html: highlightHtml,
//           });
//         });
//       }


//       // Handling Latest News
//       let LatestNewsKeys = Object.keys(values).filter((key) => key.startsWith("latest-news-"));
//       if (LatestNewsKeys.length) {
//         LatestNewsKeys.forEach((key) => {
//           let latestNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>ख़ास ख़बरें</p>`;

//           newsBody.push({
//             key: "latest-news",
//             val: values[key] || "ख़ास ख़बरें",
//             html: latestNewsHtml,
//           });
//         });
//       }

//       // Handling Category News
//       let CategoryNewsKeys = Object.keys(values).filter((key) => key.startsWith("category-news-"));
//       if (CategoryNewsKeys.length) {
//         CategoryNewsKeys.forEach((key) => {
//           let categoryNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>${selectedPrimaryCategory} से और खबरें</p>`;

//           newsBody.push({
//             key: "category-news",
//             val: values[key] || selectedPrimaryCategory && `${selectedPrimaryCategory} से और खबरें`,
//             html: categoryNewsHtml,
//           });
//         });
//       }

//       // Handling Most Read News
//       let MostReadNewsKeys = Object.keys(values).filter((key) => key.startsWith("most-read-news-"));
//       if (MostReadNewsKeys.length) {
//         MostReadNewsKeys.forEach((key) => {
//           let mostReadNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>सर्वाधिक पढ़ी गयी खबरें</p>`;
//           newsBody.push({
//             key: "most-read-news",
//             val: values[key] || "सर्वाधिक पढ़ी गयी खबरें",
//             html: mostReadNewsHtml,
//           });
//         });
//       }


//       let storiesKeys = Object.keys(values).filter((key) => key.startsWith("relpost-"));

//       if (storiesKeys.length) {
//         storiesKeys.forEach((key) => {
//           let titleValue = values[key] ? values[key] : "सम्बंधित खबरें";
//           let htmlContent = titleValue ? `<p>${titleValue}</p>` : "";

//           newsBody.push({
//             key: "relpost",
//             html: htmlContent, // Store HTML content
//             title: titleValue, // Store plain title text
//             val: selectedRowIds.join(","), // ✅ Convert to "1, 2, 3"
//           });
//         });
//       }



//       // Prepare the request data based on the form values
//       let requestData: any = {
//         titleLng: values.titleHindi || existingArticleDetails.titleLng,
//         shortTitle: values.shortTitle || existingArticleDetails.shortTitle,
//         title: values.titleEnglish || existingArticleDetails.title,
//         description: values.description || existingArticleDetails.description,
//         synopsis: values.synopsis || existingArticleDetails.synopsis,
//         byline: (reporterIds || existingArticleDetails.author.reporterIds || []).join(", "),

//         miscellaneous: {
//           pCategoryId: values.primaryCategory || existingArticleDetails.pCategory?.id, // Set Primary Category
//           sCategoryIds: selectedSecondaryCategories.length > 0
//             ? selectedSecondaryCategories
//             : existingArticleDetails.sCategories?.map((cat: any) => cat.id) || [], // Set Secondary Categories (Array)
//           storyType: values.storyType || existingArticleDetails.story?.typeId
//         },
//         media: {
//           heroMedia: {
//             heroMediaSrc: imageUrl ? imageUrl : values.leadImage,
//             heroMediaCaption: values.photoCaption || existingArticleDetails.media.heroImage.caption
//           },
//         },
//         people: {
//           editorIds: editorIds
//             ? editorIds
//             : existingArticleDetails.author.editorIds || [],
//           reporterIds: reporterIds || existingArticleDetails.author.reporterIds || [],
//           translatorId: values.translator || existingArticleDetails.author.translatorId
//         },

//         financials: {
//           ramounts: contributionAmounts || existingArticleDetails.financials.ramounts || [],
//           otherAmount: values.translatorAmount || existingArticleDetails.financials.otherAmount
//         },
//         timestamps: {
//           breakingTime: values.timeLimit || existingArticleDetails.miscellaneous.breakingTime
//         }
//       }

//       if (values.leadVideoURL) {
//         requestData.media.heroVideo = {
//           heroVideoSrc: values.leadVideoURL,
//           heroVideoHTML: `<iframe width="560" height="315" src="${values.leadVideoURL}" frameborder="0" allowfullscreen></iframe>`
//         }
//       }


//       if (newsBody.length > 0) {
//         requestData.newsBody = newsBody; // ✅ Only add if it's not empty
//       }

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/update`,
//         init: {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//           body: JSON.stringify(requestData),
//         },
//       });
//       if (response?.status === 1) {
//         message.success(response.message);
//         return true;
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   };



//   const handlePublish = async () => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       if (!publishTime) {
//         message.error("Please select a publish time!");
//         return;
//       }

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/publish`, // API URL
//         init: {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//           body: JSON.stringify({
//             datetime: publishTime.unix(), // Sending formatted date
//           }),
//         },
//       });

//       if (response && response.status === 1) {
//         setData((prevData) => prevData.filter((item) => item.ID !== selectedStory.ID));
//         setIsPublished(true);
//         message.success(response.message || "Article published successfully.");
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   };


//   const handleUnpublish = async () => {

//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${selectedStory.ID}/unpublish`, // API URL
//         init: {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });


//       if (response && response.status === 1) {
//         setData((prevData) => prevData.filter((item) => item.ID !== selectedStory.ID));
//         setIsPublished(false)
//         message.success(response.message || "Article Unpublish successfully.");
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   }

//   const fetchWriters = async (searchText: any) => {
//     if (searchText.length < 3) {
//       setWriters([]); // Hide dropdown if input is less than 3 letters
//       return;
//     }

//     setLoading(true);
//     const query = createQueryString({ q: searchText });

//     try {
//       const response = await featuredFetch({
//         input: `writer/list/basic?${query}`,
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
//         const writerOptions = response.payload.map((writer: any) => ({

//           label: (
//             <span className="text-sm">
//               <span className="">{writer.firstNameLng} {writer.lastNameLng}</span>
//               {" "}
//               (<span className="font-semibold text-xs">{writer.firstName} {writer.lastName}</span>)
//             </span>

//           ),
//           value: writer.ID.toString(),
//         }));
//         setWriters(writerOptions);
//       }
//     } catch (error: any) {
//       // message.error(error);
//     }
//     setLoading(false);
//   };
//   // Debounce function to optimize API calls
//   const debouncedFetchWriters = useCallback(debounce(fetchWriters, 500), []);



//   const fetchArticles = async () => {
//     try {
//       setLoading(true);
//       setData([]);

//       const query = createQueryString({
//         page,
//         recPerPage: pageSize,
//         q: search,
//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const fetchedData: Article[] = response.payload.data.map((Article: any) => ({

//           ID: Article.ID,
//           title: Article.title,
//           titleLng: Article.titleLng,
//           lastModifiedOn: Article.timestamps.lastModifiedOn,
//           categoryNameLng: Article.category.nameLng,
//           categoryName: Article.category.name,
//           writerName: Article.author.writerNames,
//           storyType: Article.storyType,
//           status: Article.status,
//           publishedDate: Article.timestamps.publishedOn,
//           draftedDate: Article.timestamps.lastModifiedOn,
//           scheduleDate: Article.timestamps.publishedOn


//         }));
//         setData(fetchedData);
//         setTotalRecords(response.payload.paginationInfo?.total || 0);

//       } else {
//         message.error(response?.message)
//       }
//     } catch (error: any) {
//       // message.error(error)
//     } finally {
//       setLoading(false);
//     }

//   };

//   const fetchCategoryList = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/list/basic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response && response.status === 1 && response.payload) {
//         const categoryData = response.payload.map((category: any) => ({
//           primaryCategoryID: category.ID,
//           primaryCategoryName: category.name,
//           primaryCategoryNameHindi: category.nameLng,

//         }));
//         const secondaryData = response.payload.map((category: any) => ({
//           // label: category.name + category.nameLng ,
//           label: (
//             <span className="text-sm">
//               {category.nameLng} <span className='text-xs font-semibold ml-1'>({category.name})</span>
//             </span>
//           ),
//           value: category.ID,
//         }));

//         setPrimaryCategory(categoryData)
//         setSecondaryCategory(secondaryData)
//       }
//     } catch (error: any) {
//       // message.error(error);
//     }
//   };

//   const fetchBlockOption = async () => {

//     try {
//       // setLoading(true);

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list/block-options`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });



//       if (response && response.status === 1 && response.payload) {

//         setMenuItems(response.payload)


//       } else {
//         message.error(response.message)
//       }
//     } catch (error: any) {
//       //  message.error(error);

//     }
//   };

//   const fetchStoryType = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `master-data/list/story-type`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const StoryTypeData = response.payload.data.map((storyType: any) => ({
//           storyTypeID: parseInt(JSON.parse(storyType.description).code, 10),
//           storyTypeName: storyType.name,
//           storyTypeNameHindi: storyType.nameLng
//         }));


//         setStoryType(StoryTypeData)
//       }
//     } catch (error: any) {
//       // message.error(error);
//     }
//   };
//   const fetchReporterAndTranslator = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list/reporter`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const reporterData = response.payload.map((reporter: any) => ({
//           reporterID: reporter.ID,
//           reporterName: reporter.firstName + " " + reporter.lastName,
//           reporterNameHindi: reporter.firstNameLng + " " + reporter.lastNameLng,
//         }));
//         const tranlatorData = response.payload.map((tranlator: any) => ({
//           tranlatorID: tranlator.ID,
//           tranlatorName: tranlator.firstName + " " + tranlator.lastName,
//           tranlatorNameHindi: tranlator.firstNameLng + " " + tranlator.lastNameLng,
//         }));
//         setReporter(reporterData)
//         setTranlator(tranlatorData)


//       }
//     } catch (error: any) {
//       // message.error(error);
//     }
//   };



//   useEffect(() => {

//     fetchArticleDetails()

//   }, [selectedStory.ID, isPublished])



//   useEffect(() => {
//     if (open) {
//       fetchImages(currentPage); // Fetch images when Drawer opens
//     }
//   }, [open, currentPage, imageSearch]);

//   useEffect(() => {
//     fetchBlockOption()
//     fetchStoryType()
//     fetchCategoryList()
//     fetchReporterAndTranslator()
//     fetchArticles()
//   }, [])




//   useEffect(() => {
//     form.setFieldsValue({ imageUrl });
//   }, [imageUrl]);



//   useEffect(() => {
//     fetchArticles();
//   }, [page, pageSize, search]);


//   useEffect(() => {
//     if (browseUrl && activeFieldId) {
//       form.setFieldsValue({ [`image-${activeFieldId}`]: browseUrl });
//       setSelectedFields((prevFields) =>
//         prevFields.map((f) =>
//           f.id === activeFieldId ? { ...f, value: browseUrl } : f
//         )
//       );
//     }
//   }, [browseUrl]);

//   useEffect(() => {
//     if (blockQuoteUrl && activeBlockQuoteFieldId) {
//       form.setFieldsValue({ [`blockQuoteimage-${activeBlockQuoteFieldId}`]: blockQuoteUrl });
//       setSelectedFields((prevFields) =>
//         prevFields.map((f) =>
//           f.id === activeBlockQuoteFieldId ? { ...f, image: blockQuoteUrl } : f
//         )
//       );
//     }
//   }, [blockQuoteUrl]);



//   const columns: ColumnsType<Article> = [
//     {
//       title: "#",
//       dataIndex: "ID",
//       key: "ID",
//       width: "7%",
//       render: (_: any, record: Article) => (

//         <Checkbox
//           checked={selectedRowIds.includes(record.ID.toString())} // Ensure it's string
//           onChange={() => handleRowSelection(record.ID.toString())} // Convert to string for consistency
//         />
//       ),
//     },


//     {
//       title: "Title",
//       dataIndex: "title",
//       key: "title",
//       width: "60%",
//       render: (_, record) => {
//         const details = [
//           record.ID,
//           record.lastModifiedOn,
//           record.categoryNameLng,
//           record.categoryName,
//           record.storyType,
//           record.writerName,
//         ]
//           .filter(Boolean) // ❌ Null, undefined, empty string hata dega
//           .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

//         return (
//           <div>
//             <div className="font-semibold text-gray-600">{record.titleLng}</div>
//             <div className="text-gray-600">{record.title}</div>
//             {details && <div className="text-gray-900 mt-2">{details}</div>}
//           </div>
//         );
//       },
//     },
//     { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "20%", align: "center" },

//   ];

//   return (
//     <div className=" p-4 bg-white  rounded-md ">
//       <div className=' font-semibold text-gray-600 flex gap-10'>
//         <div className="mb-10 font-semibold text-red-600 underline">Edit Post</div>
//         <div className="">
//           <Link to={`/editorial/articles-news/correction-log?Id=${selectedStory.ID}`}
//             state={{ selectedStory: selectedStory }}
//           >

//             Correction Log
//           </Link>
//         </div>
//       </div>

//       <Form
//         form={form}
//         layout="vertical"
//       >

//         <div className="flex justify-between gap-4">
//           <div className="w-[70%]">
//             {/* Title in Hindi */}
//             <Form.Item
//               label="Title (In Hindi)"
//               name="titleHindi"
//               rules={[{ required: true, message: 'Please enter title in Hindi' }]}
//               className='mb-12'
//             >
//               <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter title in Hindi..." />
//             </Form.Item>

//             <Form.Item
//               label="Short Title (In Hindi)"
//               name="shortTitle"
//               className='mb-4'
//             >
//               <Input placeholder="Enter title in English..." />
//             </Form.Item>

//             {/* Title in English */}
//             <Form.Item
//               label="Title (In English)"
//               name="titleEnglish"
//               rules={[{ required: true, message: 'Please enter title in English' }]}
//               className='mb-4'
//             >
//               <Input placeholder="Enter title in English..." />
//             </Form.Item>
//             <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please enter description' }]}>
//               <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter description" />
//             </Form.Item>

//             {/* Synopsis */}
//             <Form.Item label="Synopsis" name="synopsis" className='mb-12'  >
//               <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter synopsis" />
//             </Form.Item>

//             {/* Writers */}
//             <Form.Item label="Writers" name="writers" >
//               <Select
//                 mode="multiple"
//                 showSearch
//                 placeholder="Type at least 3 letters..."
//                 value={selectedWriters?.map((id) => {
//                   const writer: any = writers.find((w: any) => w.value === id);
//                   return writer ? { label: writer.label, value: writer.value } : { label: id, value: id };
//                 })}
//                 labelInValue
//                 onChange={(value: any) => {
//                   setSelectedWriters(value.map((item: any) => item.value)); // ✅ Always store ID properly
//                   setSearchText(""); // Clear input text after selection
//                   setWriters([]); // Close dropdown after selecting
//                 }}
//                 onSearch={(value) => {
//                   setSearchText(value);
//                   debouncedFetchWriters(value);
//                 }}
//                 options={writers}
//                 filterOption={false}
//                 loading={loading}
//                 style={{ width: "100%" }}
//                 notFoundContent={searchText.length < 3 ? null : undefined}
//               />
//             </Form.Item>

//             {selectedStoryType === 3 && (
//               <Form.Item label="Lead Video URL" name="leadVideoURL">
//                 <Input
//                   placeholder="Enter video URL (YouTube, Vimeo, etc.)"
//                   value={leadVideoURL}
//                   onChange={(e) => {
//                     setLeadVideoURL(e.target.value);
//                     form.setFieldsValue({ leadVideoURL: e.target.value });
//                   }}
//                 />
//               </Form.Item>
//             )}

//             {selectedStoryType === 3 && leadVideoURL && (
//               <div className="mt-4">
//                 {isYouTube(leadVideoURL) ? (
//                   <iframe
//                     src={getEmbedUrl(leadVideoURL)}
//                     title="Video Preview"
//                     className="w-full h-96 rounded-lg shadow-lg"
//                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                     allowFullScreen
//                   />
//                 ) : (
//                   <video
//                     src={leadVideoURL}
//                     controls
//                     className="w-full rounded-lg shadow-lg"
//                   />
//                 )}
//               </div>
//             )}

//             <div>

//               <Form.Item className='flex justify-center '>
//                 <div className="mt-2 bg-white shadow-lg rounded-lg border border-gray-200 flex z-10 animate-fadeIn">
//                   <div className="flex p-1">
//                     {menuItems?.map((item: any, index: number) => {
//                       const IconComponent = iconsMap[item.icon];
//                       return (
//                         <div
//                           key={item.key}
//                           className="relative group flex items-center"
//                           onMouseEnter={() => setOpenSubmenu(item.label)}
//                           onMouseLeave={() => setOpenSubmenu(null)}
//                         >
//                           <button
//                             className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
//                             onClick={() => {
//                               if (!item.items) {
//                                 addField(item.key, item.label);
//                               }
//                             }}
//                             onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}

//                           >
//                             {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
//                           </button>

//                           {index !== menuItems.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

//                           <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                             {item.label}
//                           </div>

//                           {openSubmenu === item.label && item.items && (
//                             <div className="absolute left-0 bottom-full mt-2 bg-white shadow-md rounded-lg w-40 border border-gray-200 animate-slideDown">
//                               {item.items?.map((sub: any) => {
//                                 const SubIconComponent = iconsMap[sub.icon];
//                                 return (
//                                   <button
//                                     key={sub.key}
//                                     className="px-4 py-2 hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
//                                     onClick={() => addField(sub.key, sub.label)}
//                                     onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Disable Enter

//                                   >
//                                     {SubIconComponent && <SubIconComponent className="text-gray-600" />}
//                                     <span>{sub.label}</span>
//                                   </button>
//                                 );
//                               })}
//                             </div>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </Form.Item>

//               <div className="mt-4 rounded-lg ">
//                 {selectedFields.map((field) => (
//                   <>


//                     <div key={`container-${field.id}`} className="relative w-full flex flex-col bg-white rounded-lg mb-2 mt-12   ">


//                       <div className='relative w-full'>
//                         <div className='flex justify-between items-center '>
//                           <h2 className="text-md text-gray-700 mb-2 font-semibold capitalize">
//                             {field.label}
//                           </h2>
//                         </div>



//                         {field.key === "paragraph" && (
//                           <Form.Item key={`paragraph-${field.id}`} name={`paragraph-${field.id}`}>
//                             <ReactQuill
//                               className="mb-3 h-28"
//                               theme="snow"
//                               placeholder="Enter paragraph"
//                               value={field.value || ""} // Ensure empty string if undefined
//                               onChange={(val) =>
//                                 setSelectedFields((prevFields) =>
//                                   prevFields.map((f) =>
//                                     f.id === field.id ? { ...f, value: val } : f
//                                   )
//                                 )
//                               }
//                             />
//                           </Form.Item>
//                         )}


//                         {field.key === "image" && (
//                           <>

//                             <div className="flex items-center gap-2">
//                               <Form.Item key={`image-${field.id}`} name={`image-${field.id}`}
//                                 className="w-full">
//                                 <Input
//                                   placeholder="Image URL"
//                                   disabled
//                                   value={field.value || ""}
//                                   onChange={(e) =>
//                                     setSelectedFields((prevFields) =>
//                                       prevFields.map((f) =>
//                                         f.id === field.id ? { ...f, value: e.target.value } : f
//                                       )
//                                     )
//                                   }
//                                   onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                                 />

//                               </Form.Item>

//                               <button
//                                 className="border px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
//                                 onClick={() => { setOpen(true); setActiveBrowse(true); setActiveFieldId(field.id) }}
//                               >
//                                 Browse
//                               </button>
//                             </div>


//                             <Form.Item key={`caption-${field.id}`} name={`caption-${field.id}`}>
//                               <Input
//                                 placeholder="Caption of image"
//                                 value={field.caption || ""}

//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>


//                             {field.value && (
//                               <div className="mt-4" key={`img-preview-${field.id}`}>
//                                 <img
//                                   src={field.value}
//                                   alt="Selected Preview"
//                                   className="w-full rounded-lg shadow-lg h-96"
//                                 />
//                               </div>
//                             )}
//                           </>
//                         )}


//                         {field.key === "video" && (
//                           <>
//                             <Form.Item key={`video-${field.id}`} name={`video-${field.id}`}>
//                               <Input
//                                 type="text"
//                                 placeholder="Enter Video URL..."
//                                 value={field.value} // ✅ Unique value per field
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>

//                             {field.value && (
//                               <div className="mt-4">
//                                 {isYouTube(field.value) ? (
//                                   <iframe
//                                     src={getEmbedUrl(field.value)}
//                                     title="Video Preview"
//                                     className="w-full h-96 rounded-lg shadow-lg"
//                                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                                     allowFullScreen
//                                   />
//                                 ) : (
//                                   <video
//                                     src={field.value}
//                                     controls
//                                     className="w-full  rounded-lg shadow-lg"
//                                   />
//                                 )}
//                               </div>
//                             )}
//                           </>
//                         )}


//                         {field.key === "audio" && (
//                           <>
//                             <Form.Item key={`audio-${field.id}`} name={`audio-${field.id}`}>
//                               <Input
//                                 type="text"
//                                 placeholder="Enter SoundCloud URL..."
//                                 value={field.value} // ✅ Unique value per field
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>

//                             {field.value && (
//                               <div className="mt-4">
//                                 {isSoundCloud(field.value) ? (
//                                   <iframe
//                                     width="100%"
//                                     height="100%"
//                                     scrolling="no"
//                                     frameBorder="no"
//                                     allow="autoplay"
//                                     src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(field.value)}`}
//                                     className="rounded-lg shadow-lg"
//                                   ></iframe>
//                                 ) : (
//                                   <audio
//                                     src={field.value}
//                                     controls
//                                     className="w-full rounded-lg shadow-lg"
//                                   />
//                                 )}
//                               </div>
//                             )}
//                           </>
//                         )}


//                         {field.key === "facebook" && (
//                           <>
//                             <Form.Item key={field.id} name={`facebook-${field.id}`}>
//                               <Input
//                                 type="text"
//                                 placeholder="Enter Facebook URL..."
//                                 value={field.value} // ✅ Unique value per field
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>

//                             {field.value && (
//                               <FacebookEmbed url={field.value} className='flex justify-center items-center' key={field.value} />
//                             )}
//                           </>
//                         )}


//                         {field.key === "twitter" && (
//                           <>
//                             <Form.Item key={`twitter-${field.id}`} name={`twitter-${field.id}`}>
//                               <Input
//                                 type="text"
//                                 placeholder="Enter Twitter URL..."
//                                 value={field.value} // ✅ Unique value per field
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>

//                             {field.value && (
//                               <XEmbed url={field.value} width={500} key={field.value} />
//                             )}
//                           </>
//                         )}

//                         {field.key === "instagram" && (
//                           <>
//                             <Form.Item key={`instagram-${field.id}`} name={`instagram-${field.id}`}>
//                               <Input
//                                 type="text"
//                                 placeholder="Enter Instagram URL..."
//                                 value={field.value} // ✅ Unique value per field
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />
//                             </Form.Item>

//                             {field.value && (
//                               <InstagramEmbed url={field.value} width={500} key={field.value} />
//                             )}
//                           </>
//                         )}


//                         {field.key === "highlight" && (
//                           <Form.Item key={`highlight-${field.id}`} name={`highlight-${field.id}`}>
//                             <Input.TextArea
//                               placeholder="Enter highlighted text..."
//                               autoSize={{ minRows: 3, maxRows: 6 }} // Auto-adjusts height
//                               value={field.value} // ✅ Unique value per field
//                               onChange={(e) =>
//                                 setSelectedFields((prevFields) =>
//                                   prevFields.map((f) =>
//                                     f.id === field.id ? { ...f, value: e.target.value } : f
//                                   )
//                                 )
//                               }
//                               onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                             />
//                           </Form.Item>
//                         )}



//                         {field.key === "blockquote" && (
//                           <>

//                             <Form.Item key={`blockquote-${field.id}`} name={`blockquote-${field.id}`}>
//                               <Input.TextArea
//                                 placeholder="Enter blockquote..."
//                                 autoSize={{ minRows: 3, maxRows: 6 }}
//                                 value={field.value}
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id ? { ...f, value: e.target.value } : f
//                                     )
//                                   )
//                                 }
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // Prevent Enter
//                               />
//                             </Form.Item>

//                             <Form.Item name={`title-${field.id}`}>
//                               <Input
//                                 placeholder="Enter title..."
//                                 value={field.source?.title || ""}
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id
//                                         ? { ...f, source: { ...f.source, title: e.target.value } }
//                                         : f
//                                     )
//                                   )
//                                 }
//                               />
//                             </Form.Item>

//                             <Form.Item name={`subTitle-${field.id}`}>
//                               <Input
//                                 placeholder="Enter subtitle..."
//                                 value={field.source?.subTitle || ""}
//                                 onChange={(e) =>
//                                   setSelectedFields((prevFields) =>
//                                     prevFields.map((f) =>
//                                       f.id === field.id
//                                         ? { ...f, source: { ...f.source, subTitle: e.target.value } }
//                                         : f
//                                     )
//                                   )
//                                 }
//                               />
//                             </Form.Item>





//                             <div>

//                               <div className="flex items-center gap-2">

//                                 <Form.Item key={`blockQuoteimage-${field.id}`} name={`blockQuoteimage-${field.id}`}
//                                   className="w-full">

//                                   <>

//                                     <Input
//                                       placeholder="Image URL"
//                                       disabled
//                                       value={field.image || ""}
//                                       onChange={(e) =>
//                                         setSelectedFields((prevFields) =>
//                                           prevFields.map((f) =>
//                                             f.id === field.id ? { ...f, value: e.target.value } : f
//                                           )
//                                         )
//                                       }
//                                       onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                                     />

//                                   </>
//                                 </Form.Item>


//                                 <button
//                                   className="border whitespace-nowrap px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
//                                   onClick={() => { setOpen(true); setActiveBlockQuote(true); setActiveBlockQuoteFieldId(field.id) }}
//                                 >
//                                   Blockquote Image
//                                 </button>
//                               </div>

//                               {field.image && (
//                                 <div className="mt-4" key={`blockQuoteimg-preview-${field.id}`}>
//                                   <img
//                                     src={field.image}
//                                     alt="Selected Preview"
//                                     className="w-full rounded-lg shadow-lg h-96"
//                                   />
//                                 </div>
//                               )}
//                             </div>
//                           </>
//                         )}


//                         {field.key === "latest-news" && (
//                           <Form.Item key={`latest-news-${field.id}`} name={`latest-news-${field.id}`}>
//                             <Input
//                               type="text"
//                               placeholder="Enter heading"
//                               value={field.value} // ✅ Unique value per field
//                               defaultValue="ख़ास ख़बरें"
//                               onChange={(e) =>
//                                 setSelectedFields((prevFields) =>
//                                   prevFields.map((f) =>
//                                     f.id === field.id ? { ...f, value: e.target.value } : f
//                                   )
//                                 )
//                               }
//                               onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                             />
//                           </Form.Item>
//                         )}

//                         {field.key === "category-news" && (
//                           <Form.Item key={`category-news-${field.id}`} name={`category-news-${field.id}`}>
//                             <Input
//                               type="text"
//                               placeholder="Enter heading"
//                               value={field.value} // ✅ Unique value per field

//                               defaultValue={selectedPrimaryCategory ? `${selectedPrimaryCategory} से और खबरें` : ""}
//                               onChange={(e) =>
//                                 setSelectedFields((prevFields) =>
//                                   prevFields.map((f) =>
//                                     f.id === field.id ? { ...f, value: e.target.value } : f
//                                   )
//                                 )
//                               }
//                               onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                             />
//                           </Form.Item>
//                         )}


//                         {field.key === "most-read-news" && (
//                           <Form.Item key={`most-read-news-${field.id}`} name={`most-read-news-${field.id}`}>
//                             <Input
//                               type="text"
//                               placeholder="Enter heading"
//                               value={field.value} // ✅ Unique value per field
//                               defaultValue="सर्वाधिक पढ़ी गयी खबरें"
//                               onChange={(e) =>
//                                 setSelectedFields((prevFields) =>
//                                   prevFields.map((f) =>
//                                     f.id === field.id ? { ...f, value: e.target.value } : f
//                                   )
//                                 )
//                               }
//                               onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                             />
//                           </Form.Item>
//                         )}

//                         {field.key === "relpost" && (
//                           <>

//                             <div className='mb-2'>

//                               <Form.Item key={`relpost-${field.id}`} name={`relpost-${field.id}`}>


//                                 <Input
//                                   type="text"
//                                   placeholder="Enter title"
//                                   value={field.relPostTitle}
//                                   defaultValue="सम्बंधित खबरें"
//                                   onChange={(e) =>
//                                     setSelectedFields((prevFields) =>
//                                       prevFields.map((f) =>
//                                         f.id === field.id ? { ...f, value: e.target.value } : f
//                                       )
//                                     )
//                                   }
//                                   className="border p-2 rounded w-full mt-2"
//                                   onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                                 />
//                               </Form.Item>
//                             </div>

//                             <div className='flex flex-col  border p-4 rounded-md mb-4'>
//                               <Input
//                                 placeholder="Search here"
//                                 className="w-full lg:w-1/4 rounded-md mb-2"
//                                 prefix={<SearchOutlined />}
//                                 value={query}
//                                 onChange={(e) => setQuery(e.target.value.toLowerCase())}
//                                 onPressEnter={handleSearch}
//                                 onClear={handleClear}
//                                 allowClear
//                                 onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
//                               />


//                               <Table
//                                 className="border rounded-md"
//                                 columns={columns}
//                                 dataSource={data}
//                                 loading={{
//                                   spinning: loading,
//                                   indicator: <Spin indicator={redLoaderIcon} />,
//                                 }}

//                                 rowKey="ID"
//                                 pagination={{
//                                   current: page,
//                                   pageSize: pageSize,
//                                   total: totalRecords,
//                                   showSizeChanger: true,
//                                   pageSizeOptions: ["10", "20", "50", "100"],
//                                   showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,

//                                   onChange: (newPage, newSize) => {
//                                     setData([]);
//                                     setPage(newPage);
//                                     setPageSize(newSize);
//                                   },
//                                 }}

//                                 rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//                                 bordered={false}
//                               />
//                             </div>
//                           </>
//                         )}
//                       </div>



//                       {/* ✅ Independent Menu for Each Field */}
//                       <div className="mt-12 bg-white  shadow-lg   rounded-lg border flex z-10 animate-fadeIn relative w-fit text-center mx-auto">
//                         <div className="flex p-1">
//                           {field.menu?.map((item: any, index: number) => {
//                             const IconComponent = iconsMap[item.icon];
//                             return (
//                               <div
//                                 key={item.key}
//                                 className="relative group flex items-center"
//                                 onMouseEnter={() => toggleSubmenu(field.id, item.label)}
//                                 onMouseLeave={() => toggleSubmenu(field.id, null)}
//                               >
//                                 {/* Parent Icon */}
//                                 <button
//                                   className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
//                                   onClick={() => {
//                                     if (!item.items) {
//                                       addField(item.key, item.label, field.id);
//                                     }
//                                   }}
//                                 >
//                                   {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
//                                 </button>

//                                 {/* Divider */}
//                                 {index !== field.menu.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

//                                 {/* Tooltip */}
//                                 <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                                   {item.label}
//                                 </div>




//                                 {/* ✅ Independent Vertical Submenu */}
//                                 {openSubmenus[field.id] === item.label && item.items && (
//                                   <div className="absolute left-0 bottom-full mt-2 bg-white shadow-md rounded-lg w-40 border border-gray-200 animate-slideDown">
//                                     {item.items?.map((sub: any) => {
//                                       const SubIconComponent = iconsMap[sub.icon];
//                                       return (
//                                         <button
//                                           key={sub.key}
//                                           className="px-4 py-2 hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
//                                           onClick={() => addField(sub.key, sub.label, field.id)}
//                                         >
//                                           {SubIconComponent && <SubIconComponent className="text-gray-600" />}
//                                           <span>{sub.label}</span>
//                                         </button>
//                                       );
//                                     })}

//                                   </div>

//                                 )}

//                               </div>
//                             );
//                           })}
//                         </div>

//                         <div className='flex items-center'>
//                           <div className="h-4 w-[1px] bg-gray-300 "></div>
//                           <Tooltip title="Delete ">
//                             <button
//                               className="text-red-500 hover:bg-gray-200 rounded-md p-2 px-4 mx-1"
//                               onClick={() => removeField(field.id)}
//                             >
//                               <MdOutlineDeleteForever className="text-xl" />
//                             </button>
//                           </Tooltip>
//                         </div>
//                       </div>
//                     </div>

//                   </>
//                 ))}
//               </div >

//             </div>

//           </div>

//           <div className="w-[25%]">

//             <div className='flex flex-col justify-center items-center min-w-[86%] max-w-[86%] place-self-center '>

//               <div className='flex justify-between gap-2'>
//                 <div className='flex-1'>
//                   <Form.Item shouldUpdate={false}>
//                     <Dropdown overlay={addHandler} trigger={["click"]}>
//                       <button type="button" className="bg-red-700 text-white font-semibold px-[24px] flex items-center gap-1 py-[5px] rounded-md  hover:bg-red-800"
//                         onClick={(e) => e.stopPropagation()}>
//                         Save <IoIosArrowDown />
//                       </button>
//                     </Dropdown>
//                   </Form.Item>

//                 </div>
//                 <div className='flex-1'>
//                   <Form.Item>
//                     <button
//                       className="bg-red-700 text-white font-semibold px-[24px] py-[5px] rounded-md hover:bg-red-800"
//                       onClick={isPublished ? handleUnpublish : handlePublish}
//                     >
//                       {isPublished ? "Unpublish" : "Publish"}
//                     </button>
//                   </Form.Item>
//                 </div>
//               </div>


//               {!isPublished ?
//                 <Form.Item label="Publish Time" name="publishTime">

//                   <DatePicker
//                     showTime
//                     format="DD MMM YYYY, h:mm A"
//                     onChange={handleDateChange}
//                     value={publishTime}
//                     allowClear
//                     disabledDate={(current) => current && current < moment().startOf('day')} // Past dates disable
//                   />
//                 </Form.Item>
//                 :
//                 <div className="mb-4 border p-1 w-full bg-secondary text-white font-semibold text-xs rounded-md flex flex-col  justify-center items-center">
//                   Published on <span className='font-medium '>
//                     {isPublished && existingArticleDetails.timestamps.publishedOn !== 0 ? existingArticleDetails.timestamps.publishedOn
//                       : "-/-/-"}
//                   </span>
//                 </div>

//               }

//               <div className='w-full'>
//                 <Form.Item>
//                   <button className=" flex justify-center items-center gap-2 bg-tertiary p-2 w-full  px-12 font-semibold text-white rounded-md">
//                     Preview Story
//                     <IoMdEye />
//                   </button>
//                 </Form.Item>
//               </div>
//             </div>

//             {/* Story Type */}
//             <Form.Item label="Story Type" name="storyType " rules={[{ required: true }]}
//             >
//               <Select placeholder="Choose..."
//                 allowClear
//                 showSearch
//                 optionFilterProp="children"
//                 onChange={(value) => {
//                   setSelectedStoryType(value);
//                   if (value !== 3) {
//                     setLeadVideoURL("");
//                     form.setFieldsValue({ leadVideoURL: "" }); // Clear input field
//                   }
//                 }}
//                 filterOption={(input: string, option: any) =>
//                   option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                 }

//               >
//                 {storyType?.map((strtype) => (
//                   <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID} >
//                     <span className='text-sm  '>{strtype.storyTypeNameHindi}</span>
//                     <span className='text-xs ml-1 font-semibold '>({strtype.storyTypeName})</span>
//                   </Select.Option>
//                 ))}
//               </Select>

//             </Form.Item>

//             {selectedStoryType === 2 && (
//               <Form.Item label="Time Limit (In Minutes)" name="timeLimit" rules={[{ required: true }]}>
//                 <Select placeholder="Choose..." allowClear>
//                   <Select.Option value={5}>5</Select.Option>
//                   <Select.Option value={10}>10</Select.Option>
//                   <Select.Option value={15}>15</Select.Option>
//                   <Select.Option value={30}>30</Select.Option>
//                 </Select>
//               </Form.Item>
//             )}

//             {/* Primary Category */}
//             {/* <Form.Item label="Primary Category" name="primaryCategory"
//               rules={[{ required: true, message: "Please select primary category!" }]}
//             >
//               <Select placeholder="Choose..."
//                 allowClear
//                 showSearch
//                 optionFilterProp="children"
//                 filterOption={(input: string, option: any) =>
//                   option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                 }
//                 onChange={(value) => {
//                   const selectedCategory = primaryCategory.find(cat => cat.primaryCategoryID === value);
//                   const categoryNameHindi = selectedCategory ? selectedCategory.primaryCategoryNameHindi : "";

//                   // ✅ Update state when primary category changes
//                   setSelectedPrimaryCategory(categoryNameHindi as any);
//                 }}
//               >
//                 {primaryCategory?.map((category) => (
//                   <Select.Option key={category.primaryCategoryID} value={category.primaryCategoryID}>
//                     <span className='text-sm  '>{category.primaryCategoryNameHindi}</span>
//                     <span className='text-xs ml-1 font-semibold'>({category.primaryCategoryName})</span>
//                   </Select.Option>
//                 ))}
//               </Select>
//             </Form.Item> */}

//             <Form.Item label="Primary Category" name="primaryCategory"
//               rules={[{ required: true, message: "Please select primary category!" }]}>
//               <Select
//                 placeholder="Choose..."
//                 allowClear
//                 showSearch
//                 optionFilterProp="label" // Use label instead of children
//                 filterOption={(input: any, option: any) =>
//                   option?.label?.toString().toLowerCase().includes(input.toLowerCase())
//                 }
//                 onChange={(value) => {
//                   const selectedCategory = primaryCategory.find(cat => cat.primaryCategoryID === value);
//                   const categoryNameHindi = selectedCategory ? selectedCategory.primaryCategoryNameHindi : "";

//                   setSelectedPrimaryCategory(categoryNameHindi as any);
//                 }}
//               >
//                 {primaryCategory?.map((category) => (
//                   <Select.Option
//                     key={category.primaryCategoryID}
//                     value={category.primaryCategoryID}
//                     label={`${category.primaryCategoryNameHindi} (${category.primaryCategoryName})`} // ✅ Set label for filtering
//                   >
//                     <span className='text-sm'>{category.primaryCategoryNameHindi}</span>
//                     <span className='text-xs ml-1 font-semibold'>({category.primaryCategoryName})</span>
//                   </Select.Option>
//                 ))}
//               </Select>
//             </Form.Item>


//             <Form.Item label="Secondary Category" name="secondaryCategory">
//               <div className="max-h-[150px] overflow-y-auto p-2 rounded space-y-1">
//                 <Checkbox.Group
//                   className="flex-col"
//                   options={secondaryCategory} // ✅ API se fetched categories
//                   value={selectedSecondaryCategories} // ✅ State ko directly use karein
//                   onChange={handleSecondaryCategoryChange} // ✅ Function ko direct pass karein
//                 />
//               </div>
//             </Form.Item>



//             {reporters.map((rep, idx) => (
//               <div key={rep.id} >

//                 {reporters.length > 1 && (
//                   <button className='flex w-full  pr-2 justify-end  hover:text-red-500  p-1 rounded-full   ' onClick={() => removeReporter(rep.id)}>
//                     <MdDeleteForever size={15} />
//                   </button>
//                 )}
//                 <Form.Item label="Reporter/Source" name={`reporter-${rep.id}-${idx}`} >

//                   <Select placeholder="Choose..."
//                     allowClear
//                     showSearch
//                     optionFilterProp="label"
//                     filterOption={(input: string, option: any) => {
//                       // option?.label?.toLowerCase().includes(input.toLowerCase())
//                       const normalizedInput = input.toLowerCase().replace(/\s+/g, ""); // Remove spaces from input
//                       const normalizedLabel = option?.label?.toLowerCase().replace(/\s+/g, ""); // Remove spaces from label

//                       return normalizedLabel.includes(normalizedInput);

//                     }}
//                   >
//                     {reporter?.map((report) => (
//                       <Select.Option key={report.reporterID} value={report.reporterID}                                                 label={`${report.reporterNameHindi} (${report.reporterName})`} // Set label here
// >
//                         <span className='text-sm'>{report.reporterNameHindi}</span>
//                         <span className='text-xs ml-1 font-semibold'>({report.reporterName})</span>
//                       </Select.Option>
//                     ))}
//                   </Select>
//                 </Form.Item>

//                 <Form.Item label="Contribution Amount" name={`contributionAmount-${rep.id}-${idx}`} >
//                   <Input
//                     type="number"
//                     placeholder="Enter amount"
//                     min="0"
//                     onChange={(e) => {
//                       const value = Number(e.target.value);
//                       if (value < 0) {
//                         e.target.value = "0"; // Prevents negative values
//                       }
//                     }}
//                   />
//                 </Form.Item>

//               </div>
//             ))}

//             <Form.Item>
//               <button className='btn' onClick={addReporter}>
//                 Add Reporter
//               </button>
//             </Form.Item>

//             {/* Translator/Other */}
//             <Form.Item label="Translator/Other" name="translator">
//               <Select placeholder="Choose..." allowClear
//                 showSearch
//                 optionFilterProp="label"
//                 filterOption={(input: string, option: any) =>{
//                     // option?.label?.toLowerCase().includes(input.toLowerCase())

//                     const normalizedInput = input.toLowerCase().replace(/\s+/g, ""); // Remove spaces from input
//                     const normalizedLabel = option?.label?.toLowerCase().replace(/\s+/g, ""); // Remove spaces from label

//                     return normalizedLabel.includes(normalizedInput);
//                 }
//                 }>
//                 {tranlator?.map((translator) => (
//                   <Select.Option key={translator.tranlatorID} value={translator.tranlatorID} label={`${translator.tranlatorNameHindi} (${translator.tranlatorName})`} // Set label here
//                   >
//                     <span className='text-sm'>{translator.tranlatorNameHindi}</span>
//                     <span className='text-xs ml-1 font-semibold'>({translator.tranlatorName})</span>                  </Select.Option>
//                 ))}
//               </Select>
//             </Form.Item>

//             {/* Translator/Other Amount */}
//             <Form.Item label="Translator/Other Amount" name="translatorAmount">
//               <Input type="number" defaultValue="0" min="0"
//                 onChange={(e) => {
//                   const value = Number(e.target.value);
//                   if (value < 0) {
//                     e.target.value = "0"; // Prevents negative values
//                   }
//                 }} />
//             </Form.Item>

//             <Form.Item className="h-32 border-dashed border flex items-center justify-center">
//               <label
//                 className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                 onClick={() => setOpen(true)} // ✅ Click karne par Drawer ya File Upload khul jayega
//               >
//                 {imageUrl ? (
//                   <div className='relative'>
//                     <img
//                       src={imageUrl}
//                       alt="Preview"
//                       className="h-28 w-auto object-cover rounded-md shadow-md"
//                     />
//                   </div>
//                 ) : (
//                   <>
//                     <PlusOutlined />
//                     Add Lead
//                   </>
//                 )}
//               </label>

//             </Form.Item>

//             {/* Drawer Component */}
//             <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>


//               <div
//                 className={`p-6 border-2 rounded-md  border-gray-300 bg-gray-50 hover:border-red-500
//                             border-dashed transition duration-200`}
//                 onDragEnter={handleDragEnter}
//                 onDragLeave={handleDragLeave}
//                 onDragOver={(e) => e.preventDefault()}
//                 onDrop={handleDrop}
//               >
//                 <div className="flex flex-col items-center justify-center">
//                   <InboxOutlined className="text-4xl text-red-500" />
//                   <p className="text-lg font-medium text-gray-700">Click or drag file to this area to upload</p>
//                 </div>
//                 <div className="mt-4 flex justify-center">
//                   <label
//                     htmlFor="fileInput"
//                     className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer hover:bg-red-700 flex items-center"
//                   >


//                     {isUploading ? <Spin indicator={whiteLoaderIcon} className="mr-2" /> : <PlusOutlined className="mr-2" />}
//                     {isUploading ? "Uploading..." : "Upload Image"}


//                   </label>
//                   <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
//                 </div>
//               </div>



//               <div className='mt-20'>
//                 <Input
//                   placeholder="Search here"
//                   className="w-1/3  rounded-md"
//                   prefix={<SearchOutlined />}
//                   value={imagequery}
//                   onChange={(e) => setImageQuery(e.target.value.toLowerCase())}
//                   onPressEnter={handleImageSearch}
//                   onClear={handleImageClear}
//                   allowClear
//                 />

//                 <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[140px] md:auto-rows-[150px] lg:auto-rows-[140px]">
//                   {imageList.length > 0 ? (
//                     imageList.map((image: any, index: number) => (
//                       <div
//                         key={index}
//                         className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer `}
//                         onClick={() => {
//                           if (activeBrowse) {
//                             setBrowseUrl(image.filePath);
//                             setActiveBrowse(false)
//                           }
//                           else if (activeBlockQuote) {
//                             setBlockQuoteUrl(image.filePath)
//                           }
//                           else {
//                             setImageUrl(image.filePath)
//                           }
//                           setOpen(false); // ✅ Close the Drawer
//                         }}
//                       >
//                         <img
//                           src={image.filePath}
//                           alt={image.title || `Uploaded-${index}`}
//                           className="w-full h-full object-cover"
//                         />
//                       </div>
//                     ))
//                   ) : (
//                     <p className="text-gray-500 col-span-3 text-center">No images found</p>
//                   )}
//                 </div>

//                 {/* Pagination */}
//                 {totalImages > recPerPage && (
//                   <div className="mt-5 flex justify-center">
//                     <Pagination
//                       current={currentPage}
//                       pageSize={imgPerPage}
//                       total={totalImages}
//                       onChange={(page: number, size: number) => {
//                         setCurrentPage(page)
//                         setImgPerPage(size);
//                       }}
//                       showSizeChanger={false}
//                     />
//                   </div>
//                 )}
//               </div>
//             </Drawer>

//             {/* Photo Caption */}
//             <Form.Item label="Photo Caption" name="photoCaption">
//               <Input placeholder="Enter photo caption" />
//             </Form.Item>
//           </div>
//         </div>
//       </Form>
//     </div>
//   );
// }





import { Form, Input, Select, Checkbox, Dropdown, Menu, message, Drawer, Spin, Table, Tooltip, Pagination, DatePicker, } from 'antd';
import { InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { IoIosArrowDown, IoMdEye } from 'react-icons/io';
import { useCallback, useEffect, useState } from 'react';
import { AiOutlineFileImage, AiOutlineVideoCamera, AiOutlineLink, AiOutlineTwitter, AiOutlineInstagram, AiOutlineHighlight, AiOutlineBarChart } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";
import { ImMagicWand } from "react-icons/im";
import { GrBlockQuote } from "react-icons/gr";
import { MdMoreVert, MdOutlineAutoStories, MdOutlineNewspaper, MdOutlineCategory, MdDeleteForever, MdOutlineDeleteForever } from "react-icons/md";
import { PiParagraph, PiSoundcloudLogo } from "react-icons/pi";
import { IoIosAttach } from "react-icons/io";
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { v4 as uuidv4 } from "uuid"; // ✅ Unique ID Generator
import { FacebookEmbed, InstagramEmbed, XEmbed } from 'react-social-media-embed';
import { createQueryString } from '../../../utils/helpers';
import { ColumnsType } from 'antd/es/table';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { debounce } from 'lodash';

import moment from "moment";

interface Article {
  ID: string;
  title: string;
  titleLng: string;
  category: string;
  author: string;
  status: string;
  lastModifiedOn: string;
  categoryName: string;
  categoryNameLng: string;
  writerName: string;
  storyType: string
  publishedDate: string
  draftedDate: string
  scheduleDate: string

}

export default function EditPost() {

  const iconsMap: any = {
    PiParagraph,
    IoIosAttach,
    AiOutlineFileImage,
    AiOutlineVideoCamera,
    PiSoundcloudLogo,
    AiOutlineLink,
    FaFacebookF,
    AiOutlineTwitter,
    AiOutlineInstagram,
    ImMagicWand,
    GrBlockQuote,
    AiOutlineHighlight,
    MdMoreVert,
    MdOutlineAutoStories,
    MdOutlineNewspaper,
    MdOutlineCategory,
    AiOutlineBarChart,
  };
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [browseUrl, setBrowseUrl] = useState<string | null>(null);
  const [blockQuoteUrl, setBlockQuoteUrl] = useState<string | null>(null);

  const navigate = useNavigate()

  const [form] = Form.useForm();
  const [menuItems, setMenuItems] = useState<any | null>(null);
  const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
  const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; primaryCategoryNameHindi: string; }[]>([]);
  const [reporter, setReporter] = useState<{ reporterID: number; reporterName: string; reporterNameHindi: string; }[]>([]);
  const [tranlator, setTranlator] = useState<{ tranlatorID: number; tranlatorName: string; tranlatorNameHindi: string; }[]>([]);
  const [secondaryCategory, setSecondaryCategory] = useState([]);
  const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [selectedFields, setSelectedFields] = useState<any[]>([]); // Multiple fields
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, string | null>>({});
  const [open, setOpen] = useState(false);
  const [selectedStoryType, setSelectedStoryType] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [data, setData] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;

  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [writers, setWriters] = useState([]); // API fetched options
  const [selectedWriters, setSelectedWriters] = useState([]); // User selected values
  const [searchText, setSearchText] = useState(""); // Track input text
  const [imageList, setImageList] = useState<string[]>([]);
  const [totalImages, setTotalImages] = useState(0); // Total 
  const [imgPerPage, setImgPerPage] = useState(51);
  const [selectedSecondaryCategories, setSelectedSecondaryCategories] = useState<number[]>([]);
  const [isUploading, setIsUploading] = useState(false); // ✅ Upload state
  const [activeBrowse, setActiveBrowse] = useState(false);

  const [activeFieldId, setActiveFieldId] = useState(null);
  const [activeBlockQuote, setActiveBlockQuote] = useState(false);
  const [activeBlockQuoteFieldId, setActiveBlockQuoteFieldId] = useState(null);

  const [existingArticleDetails, setExistingArticleDetails] = useState<any>(null);
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [leadVideoURL, setLeadVideoURL] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recPerPage = 16;
  const [publishTime, setPublishTime] = useState<moment.Moment | null>(null); // State for storing selected date


  const location = useLocation();

  const selectedStory = location.state?.selectedStory;

  const [selectedPrimaryCategory, setSelectedPrimaryCategory] = useState(null);


  const handleRowSelection = (id: string) => {
    setSelectedRowIds((prevSelected) =>
      prevSelected.includes(id)
        ? prevSelected.filter((selectedId) => selectedId !== id) // ❌ Remove if already selected
        : [...prevSelected, id] // ✅ Add if not selected
    );
  };

  const [imagequery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");

  const handleDateChange = (date: moment.Moment | null) => {
    setPublishTime(date);
  };



  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
  };
  const handleClear = () => {
    setQuery("");
    setSearch("");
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


  const handleSecondaryCategoryChange = (checkedValues: any) => {
    setSelectedSecondaryCategories(checkedValues); // ✅ Selected values ko state mein store karein
    form.setFieldsValue({ secondaryCategory: checkedValues }); // ✅ Form field update karein
  };



  const isSoundCloud = (url: string) => url.includes("soundcloud.com");



  const addField = (key: string, label: string, parentId?: string) => {
    const newFieldId = uuidv4(); // ✅ Ek hi UUID generate karo
    const newField = { id: newFieldId, key, label, menu: [...menuItems] };

    setSelectedFields((prevFields) => {
      if (parentId) {
        const parentIndex = prevFields.findIndex((field) => field.id === parentId);
        if (parentIndex !== -1) {
          return [
            ...prevFields.slice(0, parentIndex + 1), // ✅ Parent tak ka data
            newField, // ✅ Parent ke just niche insert karo
            ...prevFields.slice(parentIndex + 1), // ✅ Baaki fields maintain rakho
          ];
        }
      }

      return [newField, ...prevFields];
    });

    // ✅ Yahi ID submenu ke liye use karo
    setOpenSubmenus((prev) => ({ ...prev, [newFieldId]: null }));
  };

  const removeField = (id: string) => {
    setSelectedFields((prevFields) => prevFields.filter((field) => field.id !== id));

    // Submenu bhi remove karna zaroori hai
    setOpenSubmenus((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  };


  const toggleSubmenu = (fieldId: string, label: string | null) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [fieldId]: prev[fieldId] === label ? null : label,
    }));
  };


  const addReporter = () => {
    setReporters([...reporters, { id: Date.now(), reporter: "", contributionAmount: "" }]);
  };

  const removeReporter = (id: number) => {
    if (reporters.length > 1) {
      setReporters(reporters.filter((rep) => rep.id !== id));
    }
  };


  const isYouTube = (url: string) =>
    url.includes("youtube.com") || url.includes("youtu.be");
  const getEmbedUrl = (url: string) => {
    if (isYouTube(url)) {
      const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };




  const [videoDetails, setVideoDetails] = useState({
    mediaTitle: "",
    mediaName: "",
  });

  useEffect(() => {
    const fetchVideoDetails = async () => {
      if (!leadVideoURL) return;

      const query = createQueryString({ embed: "txtVideo", url: leadVideoURL });

      try {
        const response = await featuredFetch<ApiResult<any>>({
          input: `article/embed-data?${query}`,
          init: {
            method: "GET",
            headers: {
              source: "web-admin",
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            },
          },
        });

        if (response && response.payload) {
          setVideoDetails({
            mediaTitle: response.payload.title,
            mediaName: response.payload.provider_name,
          });
        }
      } catch (error) {
        // console.error("Error fetching video details:", error);
      }
    };

    fetchVideoDetails();
  }, [leadVideoURL]);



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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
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

      if (width < 534 || height < 300 || aspectRatio < 1.71 || aspectRatio > 1.79) {
        message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
        URL.revokeObjectURL(objectUrl); // ✅ Prevent memory leak
        return;
      }
      if (activeBrowse) {
        setBrowseUrl(objectUrl)

      } else if (activeBlockQuote) {
        setBlockQuoteUrl(objectUrl)
      }

      else {
        setImageUrl(objectUrl); // ✅ Show temporary preview before upload
      }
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

        if (activeBrowse) {
          setBrowseUrl(response.payload.filePath)
        }

        else if (activeBlockQuote) {
          setBlockQuoteUrl(response.payload.filePath)
        }
        else {
          setImageUrl(response.payload.filePath);
          form.setFieldValue("leadImage", response.payload.filePath)
        }

      } else {
        throw new Error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      throw new Error(error.message || "Error while uploading.");
    }
  };


  useEffect(() => {
    if (selectedFields.length > 0) {
      const updatedFields = selectedFields.map((field: any) => ({
        ...field,
        menu: Array.isArray(menuItems) ? [...menuItems] : [],
      }));


      setSelectedFields(updatedFields);

      const formValues: any = {};
      updatedFields.forEach((item: any) => {
        const key = `${item.key}-${item.id}`;
        formValues[key] = item.value;
        if (item.key === "image") {
          setBrowseUrl(item.value)

          if (item.caption) formValues[`caption-${item.id}`] = item.caption;
        }
        if (item.key === "blockquote") {
          if (item.title) formValues[`title-${item.id}`] = item.title;
          if (item.subTitle) formValues[`subTitle-${item.id}`] = item.subTitle;
          if (item.image) formValues[`blockQuoteimage-${item.id}`] = item.image;

        }
        if (item.key === "relpost") {
          if (item.relPostTitle) formValues[`relpost-${item.id}`] = item.relPostTitle;
          // if (item.value) setSelectedRowIds(item.value)

          if (item.value) {
            const selectedIds = item.value.split(",").map((id: string) => id.trim());
            setSelectedRowIds(selectedIds);
          }
        }
      });

      form.setFieldsValue(formValues);
    }
  }, [existingArticleDetails]);




  const fetchArticleDetails = async () => {

    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/details`,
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
        setExistingArticleDetails(response.payload); // ✅ Store API data in state

        const data = response.payload;
        const { writerNames, editorIds, reporters } = data.author;
        const { newsBody } = data;


        if (editorIds?.length && writerNames) {
          // Convert writerNames string to an array
          const writerNamesArray = writerNames.split(",").map((name: string) => name.trim());

          // Map editorIds to { label, value } objects
          const prefilledWriters = editorIds.map((id: any, index: any) => ({
            value: id,
            label: writerNamesArray[index] || `Writer ${id}` // Fallback to ID if no name found
          }));

          form.setFieldsValue({ writers: prefilledWriters });

          // Update selected writers state
          setSelectedWriters(editorIds);
        }


        if (reporters?.length) {
          const prefilledReporters = reporters.map((reporter: any) => ({
            id: reporter.ID,
            amount: reporter.amount
          }));


          // Set Form Fields for Reporters
          prefilledReporters.forEach((rep: any, idx: number) => {
            form.setFieldsValue({
              [`reporter-${rep.id}-${idx}`]: rep.id,
              [`contributionAmount-${rep.id}-${idx}`]: rep.amount
            });
          });

          setReporters(prefilledReporters); // Update state to reflect UI changes
        }



        // ✅ API se selected categories ki IDs extract karein
        const selectedCategoryIds = data.sCategories.map((cat: any) => cat.id);

        // ✅ Form ko update karein
        form.setFieldsValue({ secondaryCategory: selectedCategoryIds });
        setSelectedSecondaryCategories(selectedCategoryIds);


        const Fields = newsBody.map((item: any, index: any) => ({
          id: `field-${index}`,
          key: item.key,
          value: item.val,
          label: item.key,
          image: item.image || "", // Image handle karna
          caption: item.caption || "", // Caption handle karna
          title: item.source?.title || "", // Source title handle karna
          subTitle: item.source?.subTitle || "", // Source subtitle handle karna
          relPostTitle: item.title || "", // Source title handle karna

        }));

        setSelectedFields(Fields || []);

        form.setFieldsValue({
          titleHindi: data.titleLng,
          titleEnglish: data.title,
          shortTitle: data.shortTitle,
          description: data.description,
          synopsis: data.synopsis,
          storyType: data.story?.typeId,
          primaryCategory: data.pCategory?.id,
          translator: data.author.translatorId,
          translatorAmount: data.financials.otherAmount,
          photoCaption: data.media.heroImage.caption,
          imageUrl: data.media.heroImage.src,
          leadVideoURL: data.media.heroVideo.src,
          timeLimit: data.miscellaneous.breakingTime

        });
        const v = data.timestamps.publishedOn === 0 || data.timestamps.publishedOn === null
        setIsPublished(!v)
        setImageUrl(data.media.heroImage.src)
        setLeadVideoURL(data.media.heroVideo.src);
        setSelectedStoryType(data.story?.typeId);
        setImageUrl(data.media.heroImage.src)


      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
    }
  };




  const handleMenuClick = async ({ key }: { key: string }) => {
    if (key === "exit") {
      await handleUnsetAccess()
      navigate("/editorial/articles-news")
      return;
    }

    try {
      if (key === "save") {
        await form.validateFields();
        await handleSave();
      }
      if (key === "save_exit") {
        const isSuccess = await handleSave();
        if (isSuccess) {
          await handleUnsetAccess()
          navigate("/editorial/articles-news")
        }
        return;
      }
    } catch (error) {
    }
  };


  const addHandler = (
    <Menu onClick={handleMenuClick}>
      <Menu.Item key="save">Save</Menu.Item>
      <Menu.Item key="save_exit">Save & Exit</Menu.Item>
      <Menu.Item key="exit">Exit</Menu.Item>
    </Menu>
  );



  const handleSetAccess = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/set/story-access`, // API URL
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });


    } catch (error: any) {
      message.error(error);
    }
  }

  useEffect(() => {
    // Call immediately when component mounts
    handleSetAccess();

    // Set interval to call every 10 minutes
    const intervalId = setInterval(() => {
      handleSetAccess();
    }, 600000); // 10 minutes

    return () => clearInterval(intervalId); // Cleanup when component unmounts
  }, []); // Empty dependency array to run only once when component mounts

  const handleUnsetAccess = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/unset/story-access`, // API URL
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1) {
        // message.success(response.message || "Article Publish successfully.");
      }
    } catch (error: any) {
      message.error(error);
    }
  }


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



      let editorIds = values.writers
        ? values.writers.map((writer: any) => Number(writer.value))
        : [];
      let contributionAmounts = Object.keys(values)
        .filter(key => key.startsWith("contributionAmount-"))
        .map(key => Number(values[key] || '0')).filter(amount => !isNaN(amount))

      // Convert reporter IDs to an array
      let reporterIds = Object.keys(values)
        .filter(key => key.startsWith("reporter-"))
        .map(key => Number(values[key])).filter(id => !isNaN(id) && id > 0);

      let newsBody: any = [];

      let paragraphKeys = Object.keys(values).filter((key) =>
        key.startsWith("paragraph-")
      );

      if (paragraphKeys.length) {
        paragraphKeys.forEach((key) => {
          newsBody.push({
            key: "paragraph",
            val: values[key],
            html: values[key],
          });
        });
      }

      let ImageKeys = Object.keys(values).filter((key) =>
        key.startsWith("image-")
      );
      if (ImageKeys.length) {
        ImageKeys.forEach((key) => {

          let fieldId = key.replace("image-", ""); // Extracting ID from key
          newsBody.push({
            key: "image",
            val: values[key],
            html: values[key],
            caption: values[`caption-${fieldId}`]

          });
        });
      }

      let VideoKeys = Object.keys(values).filter((key) =>
        key.startsWith("video-")
      );
      if (VideoKeys.length) {
        VideoKeys.forEach((key) => {
          let videoHtml = values[key]
            ? `
            <iframe width='200' height='113' src="${values[key]}" frameborder='0' allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' referrerpolicy='strict-origin-when-cross-origin' allowfullscreen title=''></iframe>`
            : null;
          newsBody.push({
            key: "video",
            val: values[key],
            html: videoHtml,
          });
        });
      }


      let AudioKeys = Object.keys(values).filter((key) =>
        key.startsWith("audio-")
      );
      if (AudioKeys.length) {
        AudioKeys.forEach((key) => {
          let audioHtml = values[key]
            ? `<iframe width='100%' height='400' scrolling='no' frameborder='no' src='${values[key]}'></iframe>`
            : null;
          newsBody.push({
            key: "audio",
            val: values[key],
            html: audioHtml,
          });
        });
      }

      let FacebookKeys = Object.keys(values).filter((key) => key.startsWith("facebook-"));
      if (FacebookKeys.length) {
        FacebookKeys.forEach((key) => {
          let facebookHtml = values[key]
            ? `<div class='fb-post' data-href='${values[key]}'></div>`
            : null;

          newsBody.push({
            key: "facebook",
            val: values[key],
            html: facebookHtml,
          });
        });
      }


      // Handling Twitter posts
      let TwitterKeys = Object.keys(values).filter((key) => key.startsWith("twitter-"));
      if (TwitterKeys.length) {
        TwitterKeys.forEach((key) => {
          let twitterHtml = values[key]
            ? `<p class='twitter-post' data-href='${values[key]}'></p>`
            : null;

          newsBody.push({
            key: "twitter",
            val: values[key],
            html: twitterHtml,
          });
        });
      }



      // Handling Instagram posts
      let InstagramKeys = Object.keys(values).filter((key) => key.startsWith("instagram-"));
      if (InstagramKeys.length) {
        InstagramKeys.forEach((key) => {
          let instagramHtml = values[key]
            ? `<a href='${values[key]}'>Instagram</a>`
            : null;

          newsBody.push({
            key: "instagram",
            val: values[key],
            html: instagramHtml,
          });
        });
      }


      let BlockquoteKeys = Object.keys(values).filter((key) => key.startsWith("blockquote-"));

      if (BlockquoteKeys.length) {
        BlockquoteKeys.forEach((key) => {
          let fieldId = key.replace("blockquote-", ""); // Extracting ID from key

          newsBody.push({
            key: "blockquote",
            val: values[key] || "", // Blockquote text
            html: values[key] || "",
            image: values[`blockQuoteimage-${fieldId}`] || "", // Get the image for this blockquote
            source: {
              title: values[`title-${fieldId}`] || "", // Get title specific to this blockquote
              subTitle: values[`subTitle-${fieldId}`] || "", // Get subtitle specific to this blockquote
            },
          });
        });
      }


      // Handling Highlight
      let HighlightKeys = Object.keys(values).filter((key) => key.startsWith("highlight-"));
      if (HighlightKeys.length) {
        HighlightKeys.forEach((key) => {
          let highlightHtml = values[key] ? `<p>${values[key]}</p>` : null;
          newsBody.push({
            key: "highlight",
            val: values[key],
            html: highlightHtml,
          });
        });
      }


      // Handling Latest News
      let LatestNewsKeys = Object.keys(values).filter((key) => key.startsWith("latest-news-"));
      if (LatestNewsKeys.length) {
        LatestNewsKeys.forEach((key) => {
          let latestNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>ख़ास ख़बरें</p>`;

          newsBody.push({
            key: "latest-news",
            val: values[key] || "ख़ास ख़बरें",
            html: latestNewsHtml,
          });
        });
      }

      // Handling Category News
      let CategoryNewsKeys = Object.keys(values).filter((key) => key.startsWith("category-news-"));
      if (CategoryNewsKeys.length) {
        CategoryNewsKeys.forEach((key) => {
          let categoryNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>${selectedPrimaryCategory} से और खबरें</p>`;

          newsBody.push({
            key: "category-news",
            val: values[key] || selectedPrimaryCategory && `${selectedPrimaryCategory} से और खबरें`,
            html: categoryNewsHtml,
          });
        });
      }

      // Handling Most Read News
      let MostReadNewsKeys = Object.keys(values).filter((key) => key.startsWith("most-read-news-"));
      if (MostReadNewsKeys.length) {
        MostReadNewsKeys.forEach((key) => {
          let mostReadNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>सर्वाधिक पढ़ी गयी खबरें</p>`;
          newsBody.push({
            key: "most-read-news",
            val: values[key] || "सर्वाधिक पढ़ी गयी खबरें",
            html: mostReadNewsHtml,
          });
        });
      }


      let storiesKeys = Object.keys(values).filter((key) => key.startsWith("relpost-"));

      if (storiesKeys.length) {
        storiesKeys.forEach((key) => {
          let titleValue = values[key] ? values[key] : "सम्बंधित खबरें";
          let htmlContent = titleValue ? `<p>${titleValue}</p>` : "";

          newsBody.push({
            key: "relpost",
            html: htmlContent, // Store HTML content
            title: titleValue, // Store plain title text
            val: selectedRowIds.join(","), // ✅ Convert to "1, 2, 3"
          });
        });
      }



      // Prepare the request data based on the form values
      let requestData: any = {
        titleLng: values.titleHindi || existingArticleDetails.titleLng,
        shortTitle: values.shortTitle || existingArticleDetails.shortTitle,
        title: values.titleEnglish || existingArticleDetails.title,
        description: values.description || existingArticleDetails.description,
        synopsis: values.synopsis || existingArticleDetails.synopsis,
        byline: (reporterIds || existingArticleDetails.author.reporterIds || []).join(", "),

        miscellaneous: {
          pCategoryId: values.primaryCategory || existingArticleDetails.pCategory?.id, // Set Primary Category
          sCategoryIds: selectedSecondaryCategories.length > 0
            ? selectedSecondaryCategories
            : existingArticleDetails.sCategories?.map((cat: any) => cat.id) || [], // Set Secondary Categories (Array)
          storyType: values.storyType || existingArticleDetails.story?.typeId
        },
        media: {
          heroMedia: {
            heroMediaSrc: imageUrl ? imageUrl : values.leadImage,
            heroMediaCaption: values.photoCaption || existingArticleDetails.media.heroImage.caption
          },
        },
        people: {
          editorIds: editorIds
            ? editorIds
            : existingArticleDetails.author.editorIds || [],
          reporterIds: reporterIds || existingArticleDetails.author.reporterIds || [],
          translatorId: values.translator || existingArticleDetails.author.translatorId
        },

        financials: {
          ramounts: contributionAmounts || existingArticleDetails.financials.ramounts || [],
          otherAmount: values.translatorAmount || existingArticleDetails.financials.otherAmount
        },
        timestamps: {
          breakingTime: values.timeLimit || existingArticleDetails.miscellaneous.breakingTime
        }
      }

      if (values.leadVideoURL) {
        requestData.media.heroVideo = {
          heroVideoSrc: values.leadVideoURL,
          heroVideoHTML: `<iframe width="560" height="315" src="${values.leadVideoURL}" frameborder="0" allowfullscreen></iframe>`,
          mediaTitle: videoDetails.mediaTitle,
          mediaName: videoDetails.mediaName,
        }
      }


      if (newsBody.length > 0) {
        requestData.newsBody = newsBody; // ✅ Only add if it's not empty
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/update`,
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
        return true;
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
    }
  };



  const handlePublish = async () => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      if (!publishTime) {
        message.error("Please select a publish time!");
        return;
      }

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/publish`, // API URL
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: JSON.stringify({
            datetime: publishTime.unix(), // Sending formatted date
          }),
        },
      });

      if (response && response.status === 1) {
        setData((prevData) => prevData.filter((item) => item.ID !== selectedStory.ID));
        setIsPublished(true);
        message.success(response.message || "Article published successfully.");
      }
    } catch (error: any) {
      message.error(error);
    }
  };


  const handleUnpublish = async () => {

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStory.ID}/unpublish`, // API URL
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });


      if (response && response.status === 1) {
        setData((prevData) => prevData.filter((item) => item.ID !== selectedStory.ID));
        setIsPublished(false)
        message.success(response.message || "Article Unpublish successfully.");
      }
    } catch (error: any) {
      message.error(error);
    }
  }

  const fetchWriters = async (searchText: any) => {
    if (searchText.length < 3) {
      setWriters([]); // Hide dropdown if input is less than 3 letters
      return;
    }

    setLoading(true);
    const query = createQueryString({ q: searchText });

    try {
      const response = await featuredFetch({
        input: `writer/list/basic?${query}`,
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
        const writerOptions = response.payload.map((writer: any) => ({

          label: (
            <span className="text-sm">
              <span className="">{writer.firstNameLng} {writer.lastNameLng}</span>
              {" "}
              (<span className="font-semibold text-xs">{writer.firstName} {writer.lastName}</span>)
            </span>

          ),
          value: writer.ID.toString(),
        }));
        setWriters(writerOptions);
      }
    } catch (error: any) {
      // message.error(error);
    }
    setLoading(false);
  };
  // Debounce function to optimize API calls
  const debouncedFetchWriters = useCallback(debounce(fetchWriters, 500), []);



  const fetchArticles = async () => {
    try {
      setLoading(true);
      setData([]);

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list?${query}`,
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
        const fetchedData: Article[] = response.payload.data.map((Article: any) => ({

          ID: Article.ID,
          title: Article.title,
          titleLng: Article.titleLng,
          lastModifiedOn: Article.timestamps.lastModifiedOn,
          categoryNameLng: Article.category.nameLng,
          categoryName: Article.category.name,
          writerName: Article.author.writerNames,
          storyType: Article.storyType,
          status: Article.status,
          publishedDate: Article.timestamps.publishedOn,
          draftedDate: Article.timestamps.lastModifiedOn,
          scheduleDate: Article.timestamps.publishedOn


        }));
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message)
      }
    } catch (error: any) {
      // message.error(error)
    } finally {
      setLoading(false);
    }

  };

  const fetchCategoryList = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `category/list/basic`,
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
        const categoryData = response.payload.map((category: any) => ({
          primaryCategoryID: category.ID,
          primaryCategoryName: category.name,
          primaryCategoryNameHindi: category.nameLng,

        }));
        const secondaryData = response.payload.map((category: any) => ({
          // label: category.name + category.nameLng ,
          label: (
            <span className="text-sm">
              {category.nameLng} <span className='text-xs font-semibold ml-1'>({category.name})</span>
            </span>
          ),
          value: category.ID,
        }));

        setPrimaryCategory(categoryData)
        setSecondaryCategory(secondaryData)
      }
    } catch (error: any) {
      // message.error(error);
    }
  };

  const fetchBlockOption = async () => {

    try {
      // setLoading(true);

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list/block-options`,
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

        setMenuItems(response.payload)


      } else {
        message.error(response.message)
      }
    } catch (error: any) {
      //  message.error(error);

    }
  };

  const fetchStoryType = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `master-data/list/story-type`,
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
        const StoryTypeData = response.payload.data.map((storyType: any) => ({
          storyTypeID: parseInt(JSON.parse(storyType.description).code, 10),
          storyTypeName: storyType.name,
          storyTypeNameHindi: storyType.nameLng
        }));


        setStoryType(StoryTypeData)
      }
    } catch (error: any) {
      // message.error(error);
    }
  };
  const fetchReporterAndTranslator = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list/reporter`,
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
        const reporterData = response.payload.map((reporter: any) => ({
          reporterID: reporter.ID,
          reporterName: reporter.firstName + " " + reporter.lastName,
          reporterNameHindi: reporter.firstNameLng + " " + reporter.lastNameLng,
        }));
        const tranlatorData = response.payload.map((tranlator: any) => ({
          tranlatorID: tranlator.ID,
          tranlatorName: tranlator.firstName + " " + tranlator.lastName,
          tranlatorNameHindi: tranlator.firstNameLng + " " + tranlator.lastNameLng,
        }));
        setReporter(reporterData)
        setTranlator(tranlatorData)


      }
    } catch (error: any) {
      // message.error(error);
    }
  };



  useEffect(() => {

    fetchArticleDetails()

  }, [selectedStory.ID, isPublished])



  useEffect(() => {
    if (open) {
      fetchImages(currentPage); // Fetch images when Drawer opens
    }
  }, [open, currentPage, imageSearch]);

  useEffect(() => {
    fetchBlockOption()
    fetchStoryType()
    fetchCategoryList()
    fetchReporterAndTranslator()
    fetchArticles()
  }, [])




  useEffect(() => {
    form.setFieldsValue({ imageUrl });
  }, [imageUrl]);



  useEffect(() => {
    fetchArticles();
  }, [page, pageSize, search]);


  useEffect(() => {
    if (browseUrl && activeFieldId) {
      form.setFieldsValue({ [`image-${activeFieldId}`]: browseUrl });
      setSelectedFields((prevFields) =>
        prevFields.map((f) =>
          f.id === activeFieldId ? { ...f, value: browseUrl } : f
        )
      );
    }
  }, [browseUrl]);

  useEffect(() => {
    if (blockQuoteUrl && activeBlockQuoteFieldId) {
      form.setFieldsValue({ [`blockQuoteimage-${activeBlockQuoteFieldId}`]: blockQuoteUrl });
      setSelectedFields((prevFields) =>
        prevFields.map((f) =>
          f.id === activeBlockQuoteFieldId ? { ...f, image: blockQuoteUrl } : f
        )
      );
    }
  }, [blockQuoteUrl]);


  const modulesTitle = {
    toolbar: [
      [{ font: [] }],
      // [{ list: "ordered" }, { list: "bullet" }],
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      // [{ align: [] }],
      // ["link", "image", "video"],
      ["clean"], // Clear formatting
    ],
  };
  const modulesDescription = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }, { font: [] }],
      [{ list: "ordered" }, { list: "bullet" }],
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      [{ align: [] }],
      ["link", "image"],
      ["clean"], // Clear formatting
    ],
  };

  const columns: ColumnsType<Article> = [
    {
      title: "#",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, record: Article) => (

        <Checkbox
          checked={selectedRowIds.includes(record.ID.toString())} // Ensure it's string
          onChange={() => handleRowSelection(record.ID.toString())} // Convert to string for consistency
        />
      ),
    },


    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "60%",
      render: (_, record) => {
        const details = [
          record.ID,
          record.lastModifiedOn,
          record.categoryNameLng,
          record.categoryName,
          record.storyType,
          record.writerName,
        ]
          .filter(Boolean) // ❌ Null, undefined, empty string hata dega
          .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

        return (
          <div>
            <div className="font-semibold text-gray-600">{record.titleLng}</div>
            <div className="text-gray-600">{record.title}</div>
            {details && <div className="text-gray-900 mt-2">{details}</div>}
          </div>
        );
      },
    },
    { title: "Last Modified On", dataIndex: "lastModifiedOn", key: "lastModifiedOn", width: "20%", align: "center" },

  ];

  return (
    <div className=" p-4 bg-white  rounded-md ">
      <div className=' font-semibold text-gray-600 flex gap-10'>
        <div className="mb-10 font-semibold text-red-600 underline">Edit Post</div>
        <div className="">
          <Link to={`/editorial/articles-news/correction-log?Id=${selectedStory.ID}`}
            state={{ selectedStory: selectedStory }}
          >

            Correction Log
          </Link>
        </div>
      </div>

      <Form
        form={form}
        layout="vertical"
      >

        <div className="flex justify-between gap-4">
          <div className="w-[70%]">
            {/* Title in Hindi */}
            <Form.Item
              label="Title (In Hindi)"
              name="titleHindi"
              rules={[{ required: true, message: 'Please enter title in Hindi' }]}
              className='mb-12'
            >
              <ReactQuill modules={modulesTitle} className="h-24 mb-3" theme="snow" placeholder="Enter title in Hindi..." />
            </Form.Item>

            <Form.Item
              label="Short Title (In Hindi)"
              name="shortTitle"
              className='mb-4'
            >
              <Input placeholder="Enter title in English..." />
            </Form.Item>

            {/* Title in English */}
            <Form.Item
              label="Title (In English)"
              name="titleEnglish"
              rules={[{ required: true, message: 'Please enter title in English' }]}
              className='mb-4'
            >
              <Input placeholder="Enter title in English..." />
            </Form.Item>
            <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please enter description' }]}>
              <ReactQuill modules={modulesDescription} theme="snow" className='h-24 mb-10' placeholder="Enter description" />
            </Form.Item>

            {/* Synopsis */}
            <Form.Item label="Synopsis" name="synopsis" className='mb-12'  >
              <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter synopsis" />
            </Form.Item>

            {/* Writers */}
            <Form.Item label="Writers" name="writers">
              <Select
                mode="multiple"
                showSearch
                placeholder="Type at least 3 letters..."
                value={selectedWriters?.map((id) => {
                  const writer: any = writers.find((w: any) => w.value === id);
                  return writer ? { label: writer.label, value: writer.value } : { label: id, value: id };
                })}
                labelInValue
                onChange={(value: any) => {
                  setSelectedWriters(value.map((item: any) => item.value)); // ✅ Always store ID properly
                  setSearchText(""); // Clear input text after selection
                  setWriters([]); // Close dropdown after selecting
                }}
                onSearch={(value) => {
                  setSearchText(value);
                  debouncedFetchWriters(value);
                }}
                options={writers}
                filterOption={false}
                loading={loading}
                style={{ width: "100%" }}
                // notFoundContent={searchText.length < 3 ? null : undefined}
                notFoundContent={loading ? <Spin size="small" /> : searchText.length < 3 ? null : "No writers found"}

              />
            </Form.Item>

            {selectedStoryType === 3 && (
              <Form.Item label="Lead Video URL" name="leadVideoURL" rules={[{ required: true }]}>
                <Input
                  placeholder="Enter video URL (YouTube, Vimeo, etc.)"
                  value={leadVideoURL}
                  onChange={(e) => {
                    setLeadVideoURL(e.target.value);
                    form.setFieldsValue({ leadVideoURL: e.target.value });
                  }}
                />
              </Form.Item>
            )}

            {selectedStoryType === 3 && leadVideoURL && (

              <div className="mt-4">
                {isYouTube(leadVideoURL) ? (
                  <iframe
                    src={getEmbedUrl(leadVideoURL)}
                    title={videoDetails.mediaTitle || "Video Preview"}
                    className="w-full h-96 rounded-lg shadow-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={leadVideoURL}
                    controls
                    className="w-full rounded-lg shadow-lg"
                  />
                )}
                {/* ✅ Show Title & Provider Name */}
                {/* {videoDetails.mediaTitle && (
        <div className="mt-2">
          <p className="font-bold">{videoDetails.mediaTitle}</p>
          <p className="text-gray-600">Source: {videoDetails.mediaName}</p>
        </div>
      )} */}
              </div>
            )}

            <div>

              <Form.Item className='flex justify-center '>
                <div className="mt-2 bg-white shadow-lg rounded-lg border border-gray-200 flex z-10 animate-fadeIn">
                  <div className="flex p-1">
                    {menuItems?.map((item: any, index: number) => {
                      const IconComponent = iconsMap[item.icon];
                      return (
                        <div
                          key={item.key}
                          className="relative group flex items-center"
                          onMouseEnter={() => setOpenSubmenu(item.label)}
                          onMouseLeave={() => setOpenSubmenu(null)}
                        >
                          <button
                            className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
                            onClick={() => {
                              if (!item.items) {
                                addField(item.key, item.label);
                              }
                            }}
                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}

                          >
                            {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
                          </button>

                          {index !== menuItems.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

                          <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {item.label}
                          </div>

                          {openSubmenu === item.label && item.items && (
                            <div className="absolute left-0 bottom-full mt-2 bg-white shadow-md rounded-lg w-40 border border-gray-200 animate-slideDown">
                              {item.items?.map((sub: any) => {
                                const SubIconComponent = iconsMap[sub.icon];
                                return (
                                  <button
                                    key={sub.key}
                                    className="px-4 py-2 hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
                                    onClick={() => addField(sub.key, sub.label)}
                                    onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Disable Enter

                                  >
                                    {SubIconComponent && <SubIconComponent className="text-gray-600" />}
                                    <span>{sub.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Form.Item>

              <div className="mt-4 rounded-lg ">
                {selectedFields.map((field) => (
                  <>


                    <div key={`container-${field.id}`} className="relative w-full flex flex-col bg-white rounded-lg mb-2 mt-12   ">


                      <div className='relative w-full'>
                        <div className='flex justify-between items-center '>
                          <h2 className="text-md text-gray-700 mb-2 font-semibold capitalize">
                            {field.label}
                          </h2>
                        </div>



                        {field.key === "paragraph" && (
                          <Form.Item key={`paragraph-${field.id}`} name={`paragraph-${field.id}`}>
                            <ReactQuill
                              className="mb-3 h-28"
                              theme="snow"
                              placeholder="Enter paragraph"
                              modules={modulesDescription}
                              value={field.value || ""} // Ensure empty string if undefined
                              onChange={(val) =>
                                setSelectedFields((prevFields) =>
                                  prevFields.map((f) =>
                                    f.id === field.id ? { ...f, value: val } : f
                                  )
                                )
                              }
                            />
                          </Form.Item>
                        )}


                        {field.key === "image" && (
                          <>

                            <div className="flex items-center gap-2">
                              <Form.Item key={`image-${field.id}`} name={`image-${field.id}`}
                                className="w-full">
                                <Input
                                  placeholder="Image URL"
                                  disabled
                                  value={field.value || ""}
                                  onChange={(e) =>
                                    setSelectedFields((prevFields) =>
                                      prevFields.map((f) =>
                                        f.id === field.id ? { ...f, value: e.target.value } : f
                                      )
                                    )
                                  }
                                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                />

                              </Form.Item>

                              <button
                                className="border px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
                                onClick={() => { setOpen(true); setActiveBrowse(true); setActiveFieldId(field.id) }}
                              >
                                Browse
                              </button>
                            </div>


                            <Form.Item key={`caption-${field.id}`} name={`caption-${field.id}`}>
                              <Input
                                placeholder="Caption of image"
                                value={field.caption || ""}

                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>


                            {field.value && (
                              <div className="mt-4" key={`img-preview-${field.id}`}>
                                <img
                                  src={field.value}
                                  alt="Selected Preview"
                                  className="w-full rounded-lg shadow-lg h-96"
                                />
                              </div>
                            )}
                          </>
                        )}


                        {field.key === "video" && (
                          <>
                            <Form.Item key={`video-${field.id}`} name={`video-${field.id}`}>
                              <Input
                                type="text"
                                placeholder="Enter Video URL..."
                                value={field.value} // ✅ Unique value per field
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>

                            {field.value && (
                              <div className="mt-4">
                                {isYouTube(field.value) ? (
                                  <iframe
                                    src={getEmbedUrl(field.value)}
                                    title="Video Preview"
                                    className="w-full h-96 rounded-lg shadow-lg"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                ) : (
                                  <video
                                    src={field.value}
                                    controls
                                    className="w-full  rounded-lg shadow-lg"
                                  />
                                )}
                              </div>
                            )}
                          </>
                        )}


                        {field.key === "audio" && (
                          <>
                            <Form.Item key={`audio-${field.id}`} name={`audio-${field.id}`}>
                              <Input
                                type="text"
                                placeholder="Enter SoundCloud URL..."
                                value={field.value} // ✅ Unique value per field
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>

                            {field.value && (
                              <div className="mt-4">
                                {isSoundCloud(field.value) ? (
                                  <iframe
                                    width="100%"
                                    height="100%"
                                    scrolling="no"
                                    frameBorder="no"
                                    allow="autoplay"
                                    src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(field.value)}`}
                                    className="rounded-lg shadow-lg"
                                  ></iframe>
                                ) : (
                                  <audio
                                    src={field.value}
                                    controls
                                    className="w-full rounded-lg shadow-lg"
                                  />
                                )}
                              </div>
                            )}
                          </>
                        )}


                        {field.key === "facebook" && (
                          <>
                            <Form.Item key={field.id} name={`facebook-${field.id}`}>
                              <Input
                                type="text"
                                placeholder="Enter Facebook URL..."
                                value={field.value} // ✅ Unique value per field
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>

                            {field.value && (
                              <FacebookEmbed url={field.value} className='flex justify-center items-center' key={field.value} />
                            )}
                          </>
                        )}


                        {field.key === "twitter" && (
                          <>
                            <Form.Item key={`twitter-${field.id}`} name={`twitter-${field.id}`}>
                              <Input
                                type="text"
                                placeholder="Enter Twitter URL..."
                                value={field.value} // ✅ Unique value per field
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>

                            {field.value && (
                              <>
                                {console.log(field.value, "twitter url")
                                }

                                <div>
                                  <XEmbed url={field.value} width={500} />
                                </div>

                              </>
                            )}
                          </>
                        )}

                        {field.key === "instagram" && (
                          <>
                            <Form.Item key={`instagram-${field.id}`} name={`instagram-${field.id}`}>
                              <Input
                                type="text"
                                placeholder="Enter Instagram URL..."
                                value={field.value} // ✅ Unique value per field
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>

                            {field.value && (
                              <InstagramEmbed url={field.value} width={500} key={field.value} />
                            )}
                          </>
                        )}


                        {field.key === "highlight" && (
                          <Form.Item key={`highlight-${field.id}`} name={`highlight-${field.id}`}>
                            <Input.TextArea
                              placeholder="Enter highlighted text..."
                              autoSize={{ minRows: 3, maxRows: 6 }} // Auto-adjusts height
                              value={field.value} // ✅ Unique value per field
                              onChange={(e) =>
                                setSelectedFields((prevFields) =>
                                  prevFields.map((f) =>
                                    f.id === field.id ? { ...f, value: e.target.value } : f
                                  )
                                )
                              }
                              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                            />
                          </Form.Item>
                        )}



                        {field.key === "blockquote" && (
                          <>

                            <Form.Item key={`blockquote-${field.id}`} name={`blockquote-${field.id}`}>
                              <Input.TextArea
                                placeholder="Enter blockquote..."
                                autoSize={{ minRows: 3, maxRows: 6 }}
                                value={field.value}
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: e.target.value } : f
                                    )
                                  )
                                }
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // Prevent Enter
                              />
                            </Form.Item>

                            <Form.Item name={`title-${field.id}`}>
                              <Input
                                placeholder="Enter title..."
                                value={field.source?.title || ""}
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id
                                        ? { ...f, source: { ...f.source, title: e.target.value } }
                                        : f
                                    )
                                  )
                                }
                              />
                            </Form.Item>

                            <Form.Item name={`subTitle-${field.id}`}>
                              <Input
                                placeholder="Enter subtitle..."
                                value={field.source?.subTitle || ""}
                                onChange={(e) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id
                                        ? { ...f, source: { ...f.source, subTitle: e.target.value } }
                                        : f
                                    )
                                  )
                                }
                              />
                            </Form.Item>





                            <div>

                              <div className="flex items-center gap-2">

                                <Form.Item key={`blockQuoteimage-${field.id}`} name={`blockQuoteimage-${field.id}`}
                                  className="w-full">

                                  <>

                                    <Input
                                      placeholder="Image URL"
                                      disabled
                                      value={field.image || ""}
                                      onChange={(e) =>
                                        setSelectedFields((prevFields) =>
                                          prevFields.map((f) =>
                                            f.id === field.id ? { ...f, value: e.target.value } : f
                                          )
                                        )
                                      }
                                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                    />

                                  </>
                                </Form.Item>


                                <button
                                  className="border whitespace-nowrap px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
                                  onClick={() => { setOpen(true); setActiveBlockQuote(true); setActiveBlockQuoteFieldId(field.id) }}
                                >
                                  Blockquote Image
                                </button>
                              </div>

                              {field.image && (
                                <div className="mt-4" key={`blockQuoteimg-preview-${field.id}`}>
                                  <img
                                    src={field.image}
                                    alt="Selected Preview"
                                    className="w-full rounded-lg shadow-lg h-96"
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        )}


                        {field.key === "latest-news" && (
                          <Form.Item key={`latest-news-${field.id}`} name={`latest-news-${field.id}`}>
                            <Input
                              type="text"
                              placeholder="Enter heading"
                              value={field.value} // ✅ Unique value per field
                              defaultValue="ख़ास ख़बरें"
                              onChange={(e) =>
                                setSelectedFields((prevFields) =>
                                  prevFields.map((f) =>
                                    f.id === field.id ? { ...f, value: e.target.value } : f
                                  )
                                )
                              }
                              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                            />
                          </Form.Item>
                        )}

                        {field.key === "category-news" && (
                          <Form.Item key={`category-news-${field.id}`} name={`category-news-${field.id}`}>
                            <Input
                              type="text"
                              placeholder="Enter heading"
                              value={field.value} // ✅ Unique value per field

                              defaultValue={selectedPrimaryCategory ? `${selectedPrimaryCategory} से और खबरें` : ""}
                              onChange={(e) =>
                                setSelectedFields((prevFields) =>
                                  prevFields.map((f) =>
                                    f.id === field.id ? { ...f, value: e.target.value } : f
                                  )
                                )
                              }
                              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                            />
                          </Form.Item>
                        )}


                        {field.key === "most-read-news" && (
                          <Form.Item key={`most-read-news-${field.id}`} name={`most-read-news-${field.id}`}>
                            <Input
                              type="text"
                              placeholder="Enter heading"
                              value={field.value} // ✅ Unique value per field
                              defaultValue="सर्वाधिक पढ़ी गयी खबरें"
                              onChange={(e) =>
                                setSelectedFields((prevFields) =>
                                  prevFields.map((f) =>
                                    f.id === field.id ? { ...f, value: e.target.value } : f
                                  )
                                )
                              }
                              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                            />
                          </Form.Item>
                        )}

                        {field.key === "relpost" && (
                          <>

                            <div className='mb-2'>

                              <Form.Item key={`relpost-${field.id}`} name={`relpost-${field.id}`}>


                                <Input
                                  type="text"
                                  placeholder="Enter title"
                                  value={field.relPostTitle}
                                  defaultValue="सम्बंधित खबरें"
                                  onChange={(e) =>
                                    setSelectedFields((prevFields) =>
                                      prevFields.map((f) =>
                                        f.id === field.id ? { ...f, value: e.target.value } : f
                                      )
                                    )
                                  }
                                  className="border p-2 rounded w-full mt-2"
                                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                />
                              </Form.Item>
                            </div>

                            <div className='flex flex-col  border p-4 rounded-md mb-4'>
                              <Input
                                placeholder="Search here"
                                className="w-full lg:w-1/4 rounded-md mb-2"
                                prefix={<SearchOutlined />}
                                value={query}
                                onChange={(e) => setQuery(e.target.value.toLowerCase())}
                                onPressEnter={handleSearch}
                                onClear={handleClear}
                                allowClear
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />


                              <Table
                                className="border rounded-md"
                                columns={columns}
                                dataSource={data}
                                loading={{
                                  spinning: loading,
                                  indicator: <Spin indicator={redLoaderIcon} />,
                                }}

                                rowKey="ID"
                                pagination={{
                                  current: page,
                                  pageSize: pageSize,
                                  total: totalRecords,
                                  showSizeChanger: true,
                                  pageSizeOptions: ["10", "20", "50", "100"],
                                  showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,

                                  onChange: (newPage, newSize) => {
                                    setData([]);
                                    setPage(newPage);
                                    setPageSize(newSize);
                                  },
                                }}

                                rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                                bordered={false}
                              />
                            </div>
                          </>
                        )}
                      </div>



                      {/* ✅ Independent Menu for Each Field */}
                      <div className="mt-12 bg-white  shadow-lg   rounded-lg border flex z-10 animate-fadeIn relative w-fit text-center mx-auto">
                        <div className="flex p-1">
                          {field.menu?.map((item: any, index: number) => {
                            const IconComponent = iconsMap[item.icon];
                            return (
                              <div
                                key={item.key}
                                className="relative group flex items-center"
                                onMouseEnter={() => toggleSubmenu(field.id, item.label)}
                                onMouseLeave={() => toggleSubmenu(field.id, null)}
                              >
                                {/* Parent Icon */}
                                <button
                                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
                                  onClick={() => {
                                    if (!item.items) {
                                      addField(item.key, item.label, field.id);
                                    }
                                  }}
                                >
                                  {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
                                </button>

                                {/* Divider */}
                                {index !== field.menu.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

                                {/* Tooltip */}
                                <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  {item.label}
                                </div>




                                {/* ✅ Independent Vertical Submenu */}
                                {openSubmenus[field.id] === item.label && item.items && (
                                  <div className="absolute left-0 bottom-full mt-2 bg-white shadow-md rounded-lg w-40 border border-gray-200 animate-slideDown">
                                    {item.items?.map((sub: any) => {
                                      const SubIconComponent = iconsMap[sub.icon];
                                      return (
                                        <button
                                          key={sub.key}
                                          className="px-4 py-2 hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
                                          onClick={() => addField(sub.key, sub.label, field.id)}
                                        >
                                          {SubIconComponent && <SubIconComponent className="text-gray-600" />}
                                          <span>{sub.label}</span>
                                        </button>
                                      );
                                    })}

                                  </div>

                                )}

                              </div>
                            );
                          })}
                        </div>

                        <div className='flex items-center'>
                          <div className="h-4 w-[1px] bg-gray-300 "></div>
                          <Tooltip title="Delete ">
                            <button
                              className="text-red-500 hover:bg-gray-200 rounded-md p-2 px-4 mx-1"
                              onClick={() => removeField(field.id)}
                            >
                              <MdOutlineDeleteForever className="text-xl" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                    </div>

                  </>
                ))}
              </div >

            </div>

          </div>

          <div className="w-[25%]">

            <div className='flex flex-col justify-center items-center min-w-[86%] max-w-[86%] place-self-center '>

              <div className='flex justify-between gap-2'>
                <div className='flex-1'>
                  <Form.Item shouldUpdate={false}>
                    <Dropdown overlay={addHandler} trigger={["click"]}>
                      <button type="button" className="bg-red-700 text-white font-semibold px-[24px] flex items-center gap-1 py-[5px] rounded-md  hover:bg-red-800"
                        onClick={(e) => e.stopPropagation()}>
                        Save <IoIosArrowDown />
                      </button>
                    </Dropdown>
                  </Form.Item>

                </div>
                <div className='flex-1'>
                  <Form.Item>
                    <button
                      className="bg-red-700 text-white font-semibold px-[24px] py-[5px] rounded-md hover:bg-red-800"
                      onClick={isPublished ? handleUnpublish : handlePublish}
                    >
                      {isPublished ? "Unpublish" : "Publish"}
                    </button>
                  </Form.Item>
                </div>
              </div>


              {!isPublished ?
                <Form.Item label="Publish Time" name="publishTime">

                  <DatePicker
                    showTime
                    format="DD MMM YYYY, h:mm A"
                    onChange={handleDateChange}
                    value={publishTime}
                    allowClear
                    disabledDate={(current) => current && current < moment().startOf('day')} // Past dates disable
                  />
                </Form.Item>
                :
                <div className="mb-4 border p-1 w-full bg-secondary text-white font-semibold text-xs rounded-md flex flex-col  justify-center items-center">
                  Published on <span className='font-medium '>
                    {isPublished && existingArticleDetails.timestamps.publishedOn !== 0 ? existingArticleDetails.timestamps.publishedOn
                      : "-/-/-"}
                  </span>
                </div>

              }

              <div className='w-full'>
                <Form.Item>
                  <button className=" flex justify-center items-center gap-2 bg-tertiary p-2 w-full  px-12 font-semibold text-white rounded-md">
                    Preview Story
                    <IoMdEye />
                  </button>
                </Form.Item>
              </div>
            </div>

            {/* Story Type */}
            <Form.Item label="Story Type" name="storyType" rules={[{ required: true }]}
            >
              <Select placeholder="Choose..."
                allowClear
                showSearch
                optionFilterProp="children"
                onChange={(value) => {
                  setSelectedStoryType(value);
                  if (value !== 3) {
                    setLeadVideoURL("");
                    form.setFieldsValue({ leadVideoURL: "" }); // Clear input field
                  }
                }}
                filterOption={(input: string, option: any) =>
                  option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                }

              >
                {storyType?.map((strtype) => (
                  <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID} >
                    <span className='text-sm  '>{strtype.storyTypeNameHindi}</span>
                    <span className='text-xs ml-1 font-semibold '>({strtype.storyTypeName})</span>
                  </Select.Option>
                ))}
              </Select>

            </Form.Item>

            {selectedStoryType === 2 && (
              <Form.Item label="Time Limit (In Minutes)" name="timeLimit" rules={[{ required: true }]}>
                <Select placeholder="Choose..." allowClear>
                  <Select.Option value={5}>5</Select.Option>
                  <Select.Option value={10}>10</Select.Option>
                  <Select.Option value={15}>15</Select.Option>
                  <Select.Option value={30}>30</Select.Option>
                </Select>
              </Form.Item>
            )}

            {/* Primary Category */}
            {/* <Form.Item label="Primary Category" name="primaryCategory"
              rules={[{ required: true, message: "Please select primary category!" }]}
            >
              <Select placeholder="Choose..."
                allowClear
                showSearch
                optionFilterProp="children"
                filterOption={(input: string, option: any) =>
                  option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                }
                onChange={(value) => {
                  const selectedCategory = primaryCategory.find(cat => cat.primaryCategoryID === value);
                  const categoryNameHindi = selectedCategory ? selectedCategory.primaryCategoryNameHindi : "";

                  // ✅ Update state when primary category changes
                  setSelectedPrimaryCategory(categoryNameHindi as any);
                }}
              >
                {primaryCategory?.map((category) => (
                  <Select.Option key={category.primaryCategoryID} value={category.primaryCategoryID}>
                    <span className='text-sm  '>{category.primaryCategoryNameHindi}</span>
                    <span className='text-xs ml-1 font-semibold'>({category.primaryCategoryName})</span>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item> */}

            <Form.Item label="Primary Category" name="primaryCategory"
              rules={[{ required: true, message: "Please select primary category!" }]}>
              <Select
                placeholder="Choose..."
                allowClear
                showSearch
                optionFilterProp="label" // Use label instead of children
                filterOption={(input: any, option: any) =>
                  option?.label?.toString().toLowerCase().includes(input.toLowerCase())
                }
                onChange={(value) => {
                  const selectedCategory = primaryCategory.find(cat => cat.primaryCategoryID === value);
                  const categoryNameHindi = selectedCategory ? selectedCategory.primaryCategoryNameHindi : "";

                  setSelectedPrimaryCategory(categoryNameHindi as any);
                }}
              >
                {primaryCategory?.map((category) => (
                  <Select.Option
                    key={category.primaryCategoryID}
                    value={category.primaryCategoryID}
                    label={`${category.primaryCategoryNameHindi} (${category.primaryCategoryName})`} // ✅ Set label for filtering
                  >
                    <span className='text-sm'>{category.primaryCategoryNameHindi}</span>
                    <span className='text-xs ml-1 font-semibold'>({category.primaryCategoryName})</span>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>


            <Form.Item label="Secondary Category" name="secondaryCategory">
              <div className="max-h-[150px] overflow-y-auto p-2 rounded space-y-1">
                <Checkbox.Group
                  className="flex-col"
                  options={secondaryCategory} // ✅ API se fetched categories
                  value={selectedSecondaryCategories} // ✅ State ko directly use karein
                  onChange={handleSecondaryCategoryChange} // ✅ Function ko direct pass karein
                />
              </div>
            </Form.Item>



            {reporters.map((rep, idx) => (
              <div key={rep.id} >

                {reporters.length > 1 && (
                  <button className='flex w-full  pr-2 justify-end  hover:text-red-500  p-1 rounded-full   ' onClick={() => removeReporter(rep.id)}>
                    <MdDeleteForever size={15} />
                  </button>
                )}
                <Form.Item label="Reporter/Source" name={`reporter-${rep.id}-${idx}`} >

                  <Select placeholder="Choose..."
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    filterOption={(input: string, option: any) => {
                      // option?.label?.toLowerCase().includes(input.toLowerCase())
                      const normalizedInput = input.toLowerCase().replace(/\s+/g, ""); // Remove spaces from input
                      const normalizedLabel = option?.label?.toLowerCase().replace(/\s+/g, ""); // Remove spaces from label

                      return normalizedLabel.includes(normalizedInput);

                    }}
                  >
                    {reporter?.map((report) => (
                      <Select.Option key={report.reporterID} value={report.reporterID} label={`${report.reporterNameHindi} (${report.reporterName})`} // Set label here
                      >
                        <span className='text-sm'>{report.reporterNameHindi}</span>
                        <span className='text-xs ml-1 font-semibold'>({report.reporterName})</span>
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item label="Contribution Amount" name={`contributionAmount-${rep.id}-${idx}`} >
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    min="0"
                    defaultValue={0}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value < 0) {
                        e.target.value = '0'; // Prevents negative values
                      }
                    }}
                  />
                </Form.Item>

              </div>
            ))}

            <Form.Item>
              <button className='btn' onClick={addReporter}>
                Add Reporter
              </button>
            </Form.Item>

            {/* Translator/Other */}
            <Form.Item label="Translator/Other" name="translator">
              <Select placeholder="Choose..." allowClear
                showSearch
                optionFilterProp="label"
                filterOption={(input: string, option: any) => {
                  // option?.label?.toLowerCase().includes(input.toLowerCase())

                  const normalizedInput = input.toLowerCase().replace(/\s+/g, ""); // Remove spaces from input
                  const normalizedLabel = option?.label?.toLowerCase().replace(/\s+/g, ""); // Remove spaces from label

                  return normalizedLabel.includes(normalizedInput);
                }
                }>
                {tranlator?.map((translator) => (
                  <Select.Option key={translator.tranlatorID} value={translator.tranlatorID} label={`${translator.tranlatorNameHindi} (${translator.tranlatorName})`} // Set label here
                  >
                    <span className='text-sm'>{translator.tranlatorNameHindi}</span>
                    <span className='text-xs ml-1 font-semibold'>({translator.tranlatorName})</span>                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            {/* Translator/Other Amount */}
            <Form.Item label="Translator/Other Amount" name="translatorAmount">
              <Input type="number" defaultValue="0" min="0"
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value < 0) {
                    e.target.value = "0"; // Prevents negative values
                  }
                }} />
            </Form.Item>

            <Form.Item className="h-32 border-dashed border flex items-center justify-center">
              <label
                className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                onClick={() => setOpen(true)} // ✅ Click karne par Drawer ya File Upload khul jayega
              >
                {imageUrl ? (
                  <div className='relative'>
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="h-28 w-auto object-cover rounded-md shadow-md"
                    />
                  </div>
                ) : (
                  <>
                    <PlusOutlined />
                    Add Lead
                  </>
                )}
              </label>

            </Form.Item>

            {/* Drawer Component */}
            <Drawer width="50%" placement="right" onClose={() => setOpen(false)} open={open} maskClosable={false}>


              <div
                className={`p-6 border-2 rounded-md  border-gray-300 bg-gray-50 hover:border-red-500
                            border-dashed transition duration-200`}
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
                  <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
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

                <div className="mt-5 grid grid-cols-3 gap-3 auto-rows-[140px] md:auto-rows-[150px] lg:auto-rows-[140px]">
                  {imageList.length > 0 ? (
                    imageList.map((image: any, index: number) => (
                      <div
                        key={index}
                        className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer `}
                        onClick={() => {
                          if (activeBrowse) {
                            setBrowseUrl(image.filePath);
                            setActiveBrowse(false)
                          }
                          else if (activeBlockQuote) {
                            setBlockQuoteUrl(image.filePath)
                          }
                          else {
                            setImageUrl(image.filePath)
                          }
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

                {/* Pagination */}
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

            {/* Photo Caption */}
            <Form.Item label="Photo Caption" name="photoCaption">
              <Input placeholder="Enter photo caption" />
            </Form.Item>
          </div>
        </div>
      </Form>
    </div>
  );
}


