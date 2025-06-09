
import { Form, Input, Select, Checkbox, Dropdown, Menu, message, Drawer, Spin, Tooltip, Pagination, DatePicker, Popconfirm, Modal, } from 'antd';
// Import and configure moment for Ant Design
import 'antd/es/date-picker/style';
import { ConfigProvider } from 'antd';
import momentGenerateConfig from 'rc-picker/lib/generate/moment';

// Create a DatePicker that uses moment instead of dayjs
const MomentDatePicker = DatePicker.generatePicker<Moment>(momentGenerateConfig);
import NewsSelectionDrawer from '../../../components/NewsAndArticle/NewsSelectionDrawer';


import { InboxOutlined, LoadingOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

import CustomEditor from '../../../components/CustomEditor';



import { IoIosArrowDown, IoIosLink, IoMdEye, IoMdTime } from 'react-icons/io';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AiOutlineFileImage, AiOutlineVideoCamera, AiOutlineLink, AiOutlineInstagram, AiOutlineHighlight, AiOutlineBarChart } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";
import { ImMagicWand } from "react-icons/im";
import { GrBlockQuote } from "react-icons/gr";
import { MdMoreVert, MdOutlineAutoStories, MdOutlineNewspaper, MdOutlineCategory, MdDeleteForever, MdOutlineDeleteForever } from "react-icons/md";
import { PiParagraph, PiSoundcloudLogo } from "react-icons/pi";
import { IoIosAttach } from "react-icons/io";
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { v4 as uuidv4 } from "uuid"; // ✅ Unique ID Generator
import { FacebookEmbed, InstagramEmbed } from 'react-social-media-embed';
import { createQueryString, slugify, } from '../../../utils/helpers';
import { ColumnsType } from 'antd/es/table';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { debounce } from 'lodash';
import ErrorBoundary from "../../../components/ErrorBoundary";
import moment, { Moment } from "moment";
import { RiTwitterXFill, RiVideoChatLine } from 'react-icons/ri';
import { GiRadioTower, GiSave } from "react-icons/gi";
import dayjs from "dayjs"; // ✅ Ensure you have `dayjs` installed for date formatting

interface Article {
  id: string;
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
  picture?: string
  image?: string;
  url: string
  readTime: any
  video: any
  heroVideoHTML: any

}

interface ReporterType {
  reporterID: number;
  reporterName: string;
  reporterNameHindi: string;
  amount: number;
};
interface TranslatorType {
  tranlatorID: number;
  tranlatorName: string;
  tranlatorNameHindi: string;
  amount: number;
};

export default function EditPost() {

  const iconsMap: any = {
    PiParagraph,
    IoIosAttach,
    AiOutlineFileImage,
    AiOutlineVideoCamera,
    PiSoundcloudLogo,
    AiOutlineLink,
    FaFacebookF,
    RiTwitterXFill,

    AiOutlineInstagram,
    ImMagicWand,
    GrBlockQuote,
    AiOutlineHighlight,
    MdMoreVert,
    MdOutlineAutoStories,
    MdOutlineNewspaper,
    MdOutlineCategory,
    AiOutlineBarChart,
    RiVideoChatLine,
    GiRadioTower
  };
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [browseUrl, setBrowseUrl] = useState<string | null>(null);
  const [blockQuoteUrl, setBlockQuoteUrl] = useState<string | null>(null);

  const navigate = useNavigate()

  const [form] = Form.useForm();
  const [menuItems, setMenuItems] = useState<any | null>(null);
  const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
  const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; primaryCategoryNameHindi: string; }[]>([]);
  const [reporter, setReporter] = useState<ReporterType[]>([]);

  const [tranlator, setTranlator] = useState<TranslatorType[]>([]);
  const [secondaryCategory, setSecondaryCategory] = useState([]);
  const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [selectedFields, setSelectedFields] = useState<any[]>([]); // Multiple fields
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, string | null>>({});
  const [open, setOpen] = useState(false);
  const [selectedStoryType, setSelectedStoryType] = useState(null);


  const [loading, setLoading] = useState<boolean>(false);
  // const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const whiteLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "white" }} spin />;


  const [selectedArticlesMap, setSelectedArticlesMap] = useState<{ [fieldId: string]: Article[] }>({});
  const [writers, setWriters] = useState([]); // API fetched options
  const [selectedWriters, setSelectedWriters] = useState([]); // User selected values


  const [searchText, setSearchText] = useState(""); // Track input text
  const [mediaList, setMediaList] = useState<string[]>([]);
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
  const [imagepage, setImgPage] = useState(1);

  const [imagequery, setImageQuery] = useState("");
  const [imageSearch, setImageSearch] = useState("");

  const [selectedPrimaryCategory, setSelectedPrimaryCategory] = useState(null);
  const [selectedPrimaryCategoryEng, setSelectedPrimaryCategoryEng] = useState(null);
  const [fileType, setFileType] = useState<"image">("image");
  const [selectedVideosMap, setSelectedVideosMap] = useState<{ [fieldId: string]: any[] }>({});

  const [page, setPage] = useState<Record<string, number>>({});
  const [pageSize, setPageSize] = useState<Record<string, number>>({});
  const [search, setSearch] = useState<Record<string, string>>({});
  const [data, setData] = useState<Record<string, Article[]>>({});
  const [totalRecords, setTotalRecords] = useState<Record<string, number>>({});
  const [category, setCategory] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [author, setAuthor] = useState<Record<string, string>>({});
  const [storyTypeFilter, setStoryTypeFilter] = useState<Record<string, string>>({});

  const [writerDropdown, setWriterDropdown] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  // const [statusList, setStatusList] = useState<{ [key: string]: string }>({});
  // const [status, setStatus] = useState<{ value: string; label: string; }[]>([]);
  const [startDate, setStartDate] = useState<{ [key: string]: string }>({});
  const [endDate, setEndDate] = useState<{ [key: string]: string }>({});
  const [description, setDescription] = useState("");
  const [synopsis, setSynopsis] = useState("");


  const [searchParams] = useSearchParams();
  const selectedStoryID = searchParams.get("storyId");


  const formTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedStoryID && formTopRef.current) {
      formTopRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedStoryID]);


  const handleImageSearch = () => {
    setImageSearch(imagequery);
    setImgPage(1)
  };
  const handleImageClear = () => {
    setImageQuery("");
    setImageSearch("");
  };


  // twitter   
  const useDebounce = (value: any, delay: any) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  };

  const [twitterUrl, setTwitterUrl] = useState<{ id: string; url: string } | null>(null);
  const debouncedUrl = useDebounce(twitterUrl, 800); // 800ms delay


  useEffect(() => {
    if (
      debouncedUrl?.url &&
      (debouncedUrl.url.includes("twitter.com/") || debouncedUrl.url.includes("x.com/"))
    ) {
      const fieldToUpdate = selectedFields.find((f) => f.id === debouncedUrl.id);
      if (fieldToUpdate) {
        fetchtwitter(debouncedUrl.url, fieldToUpdate.id);
      }
    }
  }, [debouncedUrl]);


  // useEffect(() => {
  //   if (!selectedFields?.length) return;

  //   selectedFields.forEach((field) => {
  //     if (
  //       field.key === "twitter" &&
  //       field.value &&
  //       !field.embedHtml && // ✅ Optional: prevent refetch if already has embed
  //       (field.value.includes("twitter.com/") || field.value.includes("x.com/"))
  //     ) {
  //       fetchtwitter(field.value, field.id);
  //     }
  //   });
  // }, [selectedFields]);


  const publishChecklist = [
    { value: "title", label: " Are You Check English Title ?" },
    { value: "titleLng", label: " Are You Check Hindi Title ?" },
    { value: "storyUrl", label: " Are You Check Url OF The story ?" },
    // Add more items if needed
  ];

  const totalChecklistLength = publishChecklist.length;

  const [publishChecks, setPublishChecks] = useState<string[]>([]);


  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeDrawerFieldId, setActiveDrawerFieldId] = useState<string | null>(null);
  const [drawerType, setDrawerType] = useState<"related-news" | "video-news" | null>(null);


  const resetFilters = (fieldId: any) => {
    setSearch(prev => ({ ...prev, [fieldId]: "" }));
    setCategory(prev => ({ ...prev, [fieldId]: "" }));
    setAuthor(prev => ({ ...prev, [fieldId]: "" }));
    setStoryTypeFilter(prev => ({ ...prev, [fieldId]: "" }));
    setStartDate(prev => ({ ...prev, [fieldId]: "" }));
    setEndDate(prev => ({ ...prev, [fieldId]: "" }));
    setPage(prev => ({ ...prev, [fieldId]: 1 }));
    setPageSize(prev => ({ ...prev, [fieldId]: 15 }));
  };


  const fetchArticles = async (
    fieldId: string,
    currentPage?: number,
    currentPageSize?: number,
    currentSearch?: string,
    currentCategory?: string,
    currentAuthor?: string,
    currentStartDate?: string,
    currentEndDate?: string,
    storyType?: any


  ) => {
    try {
      setData((prev) => ({ ...prev, [fieldId]: [] }));


      const query = createQueryString({
        page: currentPage || page[fieldId] || 1,
        recPerPage: currentPageSize || pageSize[fieldId] || 15,
        q: currentSearch !== undefined ? currentSearch : search[fieldId] || "",
        categoryId: currentCategory !== undefined ? currentCategory : category[fieldId] || "",
        author: currentAuthor !== undefined ? currentAuthor : author[fieldId] || "",
        status: "publish",
        ...(currentStartDate ? { startDate: currentStartDate } : {}),
        ...(currentEndDate ? { endDate: currentEndDate } : {}),
        ...(storyType !== undefined ? { storyType } : {}),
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
          id: Article?.ID,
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
          scheduleDate: Article.timestamps.publishedOn,
          picture: Article.postImg,
          url: Article.url,
          readTime: Article.readTime,
          video: Article.video,
          heroVideoHTML: Article.heroVideoHTML,
        }));


        setData((prev) => ({ ...prev, [fieldId]: fetchedData }));
        setTotalRecords((prev) => ({
          ...prev,
          [fieldId]: response.payload.paginationInfo?.total || 0,
        }));
      } else {
        message.error(response?.message);
      }
    } catch (error) {
      console.error(error);
    }
  };



  const prevSelectedFieldsRef = useRef<string[]>([]);

  useEffect(() => {
    const prevFieldIds = prevSelectedFieldsRef.current;
    const currentFieldIds = selectedFields
      .filter(f => f.key === "related-news")
      .map(f => f.id);


    // Find newly added fields by comparing current with previous
    const newlyAddedFieldIds = currentFieldIds.filter(id => !prevFieldIds.includes(id));

    // Fetch articles only for newly added fields
    newlyAddedFieldIds.forEach((fieldId) => {
      fetchArticles(fieldId, page[fieldId] || 1, pageSize[fieldId] || 15, search[fieldId] || "", category[fieldId], author[fieldId], startDate[fieldId] || "",
        endDate[fieldId] || "", drawerType === "video-news" ? 3 : storyTypeFilter[fieldId]
      );
    });

    prevSelectedFieldsRef.current = currentFieldIds;

  }, [selectedFields]);



  const handleStoriesDateChange = (fieldId: string, dates: any, drawerType: any) => {
    if (dates) {
      const start = dayjs(dates[0]).format("DD-MM-YYYY");
      const end = dayjs(dates[1]).format("DD-MM-YYYY");


      setStartDate(prev => ({ ...prev, [fieldId]: start }));
      setEndDate(prev => ({ ...prev, [fieldId]: end }));
      setPage(prev => ({ ...prev, [fieldId]: 1 }));

      fetchArticles(
        fieldId,
        1,
        pageSize[fieldId] || 15,
        search[fieldId] || "",
        category[fieldId] || "",
        author[fieldId] || "",
        start,
        end,
        drawerType === "video-news" ? 3 : storyTypeFilter[fieldId]
      );
    } else {
      setStartDate(prev => ({ ...prev, [fieldId]: "" }));
      setEndDate(prev => ({ ...prev, [fieldId]: "" }));
      setPage(prev => ({ ...prev, [fieldId]: 1 }));

      // fetch without date filter to reload all data for this field
      fetchArticles(
        fieldId,
        1,
        pageSize[fieldId] || 15,
        search[fieldId] || "",
        category[fieldId] || "",
        author[fieldId] || "",
        "", // startDate empty
        "", // endDate empty
        drawerType === "video-news" ? 3 : storyTypeFilter[fieldId]
      );
    }
  };





  const fetchWriterStoriesDropdown = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `writer/list/basic`,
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
        const fetchedwriterData = response.payload.map((writer: any) => ({
          // ID: writer.ID,
          ID: String(writer.ID),
          name: writer.firstName + " " + writer.lastName,
          nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
        }));


        setWriterDropdown(fetchedwriterData)
      }
    } catch (error: any) {
      console.error(error);
    }
  };



  const fetchCategoryDropdown = async () => {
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
        const fetchedParentData = response.payload.map((category: any) => ({
          // ID: category.ID,
          ID: String(category.ID),
          name: category.name,
          nameLng: category.nameLng ? category.nameLng : category.name
        }));


        setCategories(fetchedParentData)
      }
    } catch (error: any) {
      console.error(error);
    }
  };





  const fetchtwitter = async (url: any, id: any) => {
    if (!url || url.length < 10) return;

    try {
      // setLoading(true);
      setSelectedFields(prevFields =>
        prevFields.map(f =>
          f.id === id ? { ...f, loading: true } : f
        )
      );
      const query = createQueryString({
        embed: "txtTwitter",
        url,
      });

      const response = await featuredFetch({
        input: `/article/embed-data?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1 && response?.payload?.html) {
        const html = response.payload.html;

        setSelectedFields((prevFields) =>
          prevFields.map((f) =>
            f.id === id ? { ...f, embedHtml: html } : f
          )
        );
      }

      else {
        message.error(response?.message || "Failed to load");
      }
    } catch (err: any) {
      message.error(err);
    } finally {
      setSelectedFields(prevFields =>
        prevFields.map(f =>
          f.id === id ? { ...f, loading: false } : f
        )
      );
    }
  };

  useEffect(() => {
    const scriptExists = !!document.querySelector("script[src*='platform.twitter.com']");

    if (!scriptExists) {
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      document.body.appendChild(script);
    } else {
      (window).twttr?.widgets?.load();
    }
  }, [selectedFields.map((f) => f.embedHtml).join("")]);


  const fetchmedia = async (type: "image") => {
    try {
      setMediaList([]);
      setTotalImages(0);
      setLoading(true);

      const query = createQueryString({
        page: imagepage,
        recPerPage: imgPerPage,
        q: imageSearch,
        fileType: type,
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
        setMediaList(response.payload.data);

        setTotalImages(response.payload.paginationInfo?.total || 0);


      } else {
        message.error(response?.message || "Failed to load media");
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

  const fieldRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [newlyAddedFieldId, setNewlyAddedFieldId] = useState<string | null>(null);

  const addField = (key: string, label: string, parentId?: string) => {


    const newFieldId = uuidv4(); // ✅ Ek hi UUID generate karo
    const newField = { id: newFieldId, key, label, menu: [...menuItems] };
    setNewlyAddedFieldId(newFieldId); // 👈 set scroll target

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

  useEffect(() => {
    if (newlyAddedFieldId && fieldRefs.current[newlyAddedFieldId]) {
      fieldRefs.current[newlyAddedFieldId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      setNewlyAddedFieldId(null); // reset after scroll
    }
  }, [selectedFields]); // run when new field is added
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

  const isVimeo = (url: string) =>
    url.includes("vimeo.com");
  const isDailymotion = (url: string) =>
    url.includes("dailymotion.com") || url.includes("dai.ly");


  const getEmbedUrl = (url: string) => {
    if (isYouTube(url)) {
      const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (isVimeo(url)) {
      const videoId = url.split("/").pop();
      return `https://player.vimeo.com/video/${videoId}`;
    }
    if (isDailymotion(url)) {
      const videoId = url.split("/").pop()?.split("_")[0];
      return `https://www.dailymotion.com/embed/video/${videoId}`;
    }
    return "";
  };

  const isSupportedVideo = (url: string) =>
    isYouTube(url) || isVimeo(url) || isDailymotion(url);


  const [videoDetails, setVideoDetails] = useState({
    mediaTitle: "",
    mediaName: "",
    html: ""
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
            html: response.payload.html
          });
        }
      } catch (error) {
        // console.error("Error fetching video details:", error);
      }
    };

    fetchVideoDetails();
  }, [leadVideoURL]);


  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | any>(null);
  const [filePreview, setFilePreview] = useState<string>("");
  const [uploadForm] = Form.useForm();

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
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileForPreview(files[0]); // Modified to use new handler
    }
  };

  // New unified handler for both drag-drop and file input
  // const handleFileForPreview = (file: File) => {
  //   // Validate image type
  //   if (!file.type.startsWith('image/')) {
  //     message.error("Only image files are allowed!");
  //     return;
  //   }

  //   setSelectedFile(file);
  //   setFilePreview(URL.createObjectURL(file));
  //   setUploadModalVisible(true); // Open modal
  // };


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

      if ((width < 534 || height < 300) || (aspectRatio < 1.71 || aspectRatio > 1.79)) {
        message.error("Image must be at least 534x300px and have an aspect ratio between 1.71 and 1.79.");
        URL.revokeObjectURL(objectUrl); // cleanup
        return;
      }

      // ✅ Valid image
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
      e.target.value = ""; // Reset input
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
      formData.append("mediaTitle", values.title);
      formData.append("mediaTitleLng", values.titleLng);
      formData.append("altText", values.altText || "");
      // formData.append("description", values.description || "");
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
        message.success(response.message || "Image uploaded successfully!");
        handleUploadModalClose()
        setUploadModalVisible(false);
        fetchmedia("image");
      } else {
        message.error(response?.message || "File upload failed.");
      }
    } catch (error: any) {
      message.error(error || "Error uploading image");
    } finally {
      setIsUploading(false);
      // Clean up old preview if any
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }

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


  useEffect(() => {
    if (selectedFields.length > 0) {
      const updatedFields = selectedFields.map((field: any) => ({
        ...field,
        menu: Array.isArray(menuItems) ? [...menuItems] : [],
      }));


      setSelectedFields(updatedFields);

      const formValues: any = {};
      const initialSelectedVideosMap: Record<string, any[]> = {}; // ✅ for video-news
      const initialSelectedRelatedArticlesMap: Record<string, any[]> = {}; // ✅ Add this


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

        if (item.key === "video-news") {
          // ✅ Pre-fill video map by field ID
          if (item.videonewsTitle) formValues[`videoNews-${item.id}`] = item.videonewsTitle;
          if (Array.isArray(item.videoNewsItem)) {
            initialSelectedVideosMap[item.id] = item.videoNewsItem;
          }
        }

        if (item.key === "related-news" && Array.isArray(item.relPostItem)) {
          if (item.relPostTitle) formValues[`relpost-${item.id}`] = item.relPostTitle;
          initialSelectedRelatedArticlesMap[item.id] = item.relPostItem;
        }
      });

      form.setFieldsValue(formValues);
      setSelectedVideosMap(initialSelectedVideosMap); // ✅ Set video-news prefilled videos
      setSelectedArticlesMap(initialSelectedRelatedArticlesMap); // ✅ for related-news
    }

    if (!selectedFields?.length) return;

    selectedFields.forEach((field) => {
      if (
        field.key === "twitter" &&
        field.value &&
        !field.embedHtml && // ✅ Optional: prevent refetch if already has embed
        (field.value.includes("twitter.com/") || field.value.includes("x.com/"))
      ) {
        fetchtwitter(field.value, field.id);
      }
    });
  }, [existingArticleDetails]);




  const fetchArticleDetails = async () => {

    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStoryID}/details`,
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
        setSelectedPrimaryCategory(data?.pCategory?.nameLng)
        setSelectedPrimaryCategoryEng(data?.pCategory?.name)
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
            id: reporter?.ID,
            amount: reporter.amount,
            // skipByline: reporter.skipByline || false // default false if not provided

          }));


          // Set Form Fields for Reporters
          prefilledReporters.forEach((rep: any, idx: number) => {
            form.setFieldsValue({
              [`reporter-${rep.id}-${idx}`]: rep.id,
              [`contributionAmount-${rep.id}-${idx}`]: rep.amount,
              // [`skipByline-${rep.id}-${idx}`]: rep.skipByline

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
          image: item.image || "",
          caption: item.caption || "",
          title: item.source?.title || "",
          subTitle: item.source?.subTitle || "",
          relPostTitle: item.title || "",
          relPostItem: Array.isArray(item.items)
            ? item.items.map((article: any) => ({
              ...article,
              titleLng: article.title, // ✅ Map "title" from API to "titleLng"
              storyType: storyTypeReverseMap[article.storyType] || "", // ✅ Convert number to string


            }))
            : "",
          videonewsTitle: item.title,
          videoNewsItem: Array.isArray(item.items)
            ? item.items.map((video: any) => ({
              ...video,
              titleLng: video.title, // ✅ Same here for video-news
              storyType: storyTypeReverseMap[video.storyType] || "", // ✅ Convert number to string

            }))
            : "",
        }));


        setSelectedFields(Fields || []);

        form.setFieldsValue({
          titleHindi: data.titleLng,
          titleEnglish: data.title,
          shortTitle: data.shortTitle,
          description: data.description,
          synopsis: !data.synopsis ? data.description : data.synopsis,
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


  const storyTypeMap: Record<string, number> = {
    Regular: 1,
    Breaking: 2,
    Video: 3,
    Photo: 4,
    Ticker: 5,
    Analysis: 6,
    Article: 7
    // aur bhi types ho to yahan add karo
  };

  const storyTypeReverseMap: Record<number, string> = {
    1: "Regular",
    2: "Breaking",
    3: "Video",
    4: "Photo",
    5: "Ticker",
    6: "Analysis",
    7: "Article"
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
        input: `article/${selectedStoryID}/set/story-access`, // API URL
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
        input: `article/${selectedStoryID}/unset/story-access`, // API URL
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

      // let skipByline = Object.keys(values)
      // .filter(key => key.startsWith("skipByline-"))
      // .map(key => values[key] ? 1 : 0);


      let newsBody: any[] = [];

      Object.keys(values).forEach((key) => {
        if (key.startsWith("paragraph-")) {
          newsBody.push({
            key: "paragraph",
            val: values[key],
            html: values[key],
          });
        } else if (key.startsWith("image-")) {
          let fieldId = key.replace("image-", "");
          newsBody.push({
            key: "image",
            val: values[key],
            html: values[key],
            caption: values[`caption-${fieldId}`],
          });
        } else if (key.startsWith("video-")) {
          let videoHtml = values[key]
            ? `<iframe width='200' height='113' src="${values[key]}" frameborder='0' allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' referrerpolicy='strict-origin-when-cross-origin' allowfullscreen title='Video'></iframe>`
            : null;
          newsBody.push({
            key: "video",
            val: values[key],
            html: videoHtml,
          });
        } else if (key.startsWith("audio-")) {
          let audioHtml = values[key]
            ? `<iframe width='100%' height='400' scrolling='no' frameborder='no' src='${values[key]}'></iframe>`
            : null;
          newsBody.push({
            key: "audio",
            val: values[key],
            html: audioHtml,
          });
        } else if (key.startsWith("facebook-")) {
          let facebookHtml = values[key]
            ? `<div class='fb-post' data-href='${values[key]}'></div>`
            : null;
          newsBody.push({
            key: "facebook",
            val: values[key],
            html: facebookHtml,
          });
        } else if (key.startsWith("twitter-")) {
          const matchedField = selectedFields.find(f => f.key === "twitter" && values[key] === f.value);
          newsBody.push({
            key: "twitter",
            val: values[key],
            html: matchedField?.embedHtml || null,
          });


        } else if (key.startsWith("instagram-")) {
          let instagramHtml = values[key]
            ? `<a href='${values[key]}'>Instagram</a>`
            : null;
          newsBody.push({
            key: "instagram",
            val: values[key],
            html: instagramHtml,
          });
        } else if (key.startsWith("blockquote-")) {
          let fieldId = key.replace("blockquote-", "");
          newsBody.push({
            key: "blockquote",
            val: values[key] || "",
            html: values[key] || "",
            image: values[`blockQuoteimage-${fieldId}`] || "",
            source: {
              title: values[`title-${fieldId}`] || "",
              subTitle: values[`subTitle-${fieldId}`] || "",
            },
          });
        } else if (key.startsWith("highlight-")) {
          let highlightHtml = values[key] ? `<p>${values[key]}</p>` : null;
          newsBody.push({
            key: "highlight",
            val: values[key],
            html: highlightHtml,
          });
        } else if (key.startsWith("latest-news-")) {
          let latestNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>ताज़ा ख़बरें</p>`;
          newsBody.push({
            key: "latest-news",
            val: values[key] || "ताज़ा ख़बरें",
            html: latestNewsHtml,
          });
        } else if (key.startsWith("category-news-")) {
          // let fieldId = key.replace("category-news-", "");
          let categoryNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>${selectedPrimaryCategory} से और खबरें</p>`;
          newsBody.push({
            key: "category-news",
            val: values[key] || `${selectedPrimaryCategory} से और खबरें`,
            html: categoryNewsHtml,
          });
        } else if (key.startsWith("most-read-news-")) {
          let mostReadNewsHtml = values[key] ? `<p>${values[key]}</p>` : `<p>सर्वाधिक पढ़ी गयी खबरें</p>`;
          newsBody.push({
            key: "most-read-news",
            val: values[key] || "सर्वाधिक पढ़ी गयी खबरें",
            html: mostReadNewsHtml,
          });
        }


        else if (key.startsWith("videoNews-")) {
          const fieldId = key.replace("videoNews-", "");
          const selectedVideos = selectedVideosMap[fieldId] || [];
          const titleValue = values[key] || "वीडियो न्यूज़";


          if (selectedVideos.length > 0) {
            newsBody.push({
              key: "video-news",
              title: titleValue,
              items: selectedVideos.map((video: any) => ({
                id: video.id,
                title: video.title,
                url: video.url,
                video: video.video,
                image: video.picture || video.image || "",
                heroVideoHTML: video.heroVideoHTML || "",
                storyType: storyTypeMap[video.storyType] || 0
              }))
            });
          }
        }

        else if (key.startsWith("relpost-")) {
          const fieldId = key.split("relpost-")[1]; // extract the field's unique ID
          const titleValue = values[key] || "सम्बंधित खबरें";
          const selectedArticles = selectedArticlesMap[fieldId] || [];

          newsBody.push({
            key: "related-news",
            title: titleValue,
            items: selectedArticles.map((article: any) => ({
              id: article.id,
              image: article.picture || article.image || "", // Add fallback if image is missing
              title: article.titleLng,
              url: article.url, // Update if you have actual URL
              readTime: article.readTime || "",
              storyType: storyTypeMap[article.storyType] || 0
            })),
          });
        }

      });

      // Prepare the request data based on the form values
      let requestData: any = {
        titleLng: values.titleHindi,
        shortTitle: values.shortTitle,
        title: values.titleEnglish,
        description: values.description,
        synopsis: values.synopsis,
        // byline: (reporterIds || existingArticleDetails.author.reporterIds || []).join(", "),

        miscellaneous: {
          pCategoryId: values.primaryCategory || existingArticleDetails.pCategory?.id, // Set Primary Category
          sCategoryIds: selectedSecondaryCategories.length > 0
            ? selectedSecondaryCategories
            : existingArticleDetails.sCategories?.map((cat: any) => cat.id) || [], // Set Secondary Categories (Array)
          storyType: values.storyType || existingArticleDetails.story?.typeId,
          // skipByline :skipByline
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
          // heroVideoHTML: `<iframe width="560" height="315" src="${values.leadVideoURL}" frameborder="0" allowfullscreen></iframe>`,
          heroVideoHTML: videoDetails.html,
          mediaTitle: videoDetails.mediaTitle,
          mediaName: videoDetails.mediaName,
        }
      }

      if (newsBody.length > 0) {
        requestData.newsBody = newsBody; // ✅ Only add if it's not empty
      }


      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStoryID}/update`,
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
        fetchArticleDetails()
        return true;
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
    }
  };




  const [publishTime, setPublishTime] = useState<Moment>(moment());
  const [autoUpdate, setAutoUpdate] = useState(true);
  const dateFormat = 'D MMM, YYYY HH:mm:ss A';

  // Update every second if autoUpdate is true
  useEffect(() => {
    let timer: number | undefined;
    if (autoUpdate) {
      timer = window.setInterval(() => {
        setPublishTime(moment());
      }, 1000);
    }
    return () => {
      if (timer !== undefined) {
        clearInterval(timer);
      }
    };
  }, [autoUpdate]);

  // Handle date selection
  const handleDateChange = (value: Moment | null) => {
    if (value && moment.isMoment(value)) {
      setPublishTime(value);
      setAutoUpdate(false); // Stop live update on valid selection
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
        input: `article/${selectedStoryID}/publish`,
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
          body: JSON.stringify({
            datetime: publishTime.unix(), // Convert to Unix timestamp
          }),
        },
      });

      if (response && response.status === 1) {
        // setData((prevData) => prevData.filter((item) => item?.id !== selectedStoryID));

        setIsPublished(true);
        message.success(response.message || "Article published successfully.");
        setIsModalOpen(false)

      }
    } catch (error: any) {
      message.error(error);
    }
  };

  const handleUnpublish = async () => {

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStoryID}/unpublish`, // API URL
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
        // setData((prevData) => prevData.filter((item) => item?.id !== selectedStoryID));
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
          value: writer?.ID.toString(),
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
          primaryCategoryID: category?.ID,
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
          value: category?.ID,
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
          reporterID: reporter?.ID,
          reporterName: reporter.firstName + " " + reporter.lastName,
          reporterNameHindi: reporter.firstNameLng + " " + reporter.lastNameLng,
          amount: reporter.amount || 0, // ✅ this is important
        }));
        const tranlatorData = response.payload.map((tranlator: any) => ({
          tranlatorID: tranlator?.ID,
          tranlatorName: tranlator.firstName + " " + tranlator.lastName,
          tranlatorNameHindi: tranlator.firstNameLng + " " + tranlator.lastNameLng,
          amount: tranlator.amount || 0, // ✅ Add this

        }));
        setReporter(reporterData)
        setTranlator(tranlatorData)


      }
    } catch (error: any) {
      // message.error(error);
    }
  };

  const handleReporterAmountChange = (value: number | string, repId: number | string, idx: number) => {
    const selectedReporter = reporter.find((r) => r.reporterID === value);
    if (selectedReporter) {
      form.setFieldsValue({
        [`contributionAmount-${repId}-${idx}`]: selectedReporter.amount || 0,
      });
    }
  };


  const handleTranslatorAmountChange = (value: number | string) => {
    const selectedTranslator = tranlator.find(t => t.tranlatorID === value);
    if (selectedTranslator) {
      form.setFieldsValue({
        translatorAmount: selectedTranslator.amount || 0,
      });
    }
  };



  useEffect(() => {

    fetchArticleDetails()
  }, [selectedStoryID, isPublished])


  useEffect(() => {
    if (fileType === "image") {
      fetchmedia("image")
    }
  }, [imagepage, imageSearch]);

  useEffect(() => {
    fetchBlockOption()
    fetchStoryType()
    fetchCategoryList()
    fetchReporterAndTranslator()
    fetchCategoryDropdown()
    fetchWriterStoriesDropdown()
    // fetchStatusDropdown()
  }, [])



  useEffect(() => {
    form.setFieldsValue({ imageUrl });
  }, [imageUrl]);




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






  const [tags, setTags] = useState([]); // API fetched options
  const [selectedTags, setSelectedTags] = useState([]); // User selected values
  const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);

  const handleCloseSeoDrawer = () => {
    setSeoDrawerVisible(false); // ✅ Close the drawer
    form.setFieldsValue({ tags: [] }); // Reset only the tags field
    setSelectedTags([]); // Reset selected tags state
    setExistingSEODetails(null); // Reset existing article details
  };



  const fetchTags = async (searchText: string) => {

    if (searchText.length < 3) {
      setTags([]);
      return;
    }

    setLoading(true);
    const query = createQueryString({ q: searchText });

    try {
      const response = await featuredFetch({
        input: `tags/list/basic?${query}`,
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
        const tagOptions = response.payload.map((tag: any) => ({
          label: tag.name,
          value: tag.ID.toString(),
        }));
        setTags(tagOptions);
      } else {
        setTags([]);
      }
    } catch (error: any) {
      // console.error("Error fetching tags:", error);
      setTags([]);
    }

    setLoading(false);
  };


  const debouncedFetchTags = useCallback(
    debounce((searchText) => {
      fetchTags(searchText);
    }, 500),
    []
  );


  const filteredTags = tags.filter(
    (tag: any) => tag.label.toLowerCase() !== searchText.trim().toLowerCase()
  );


  const [existingSEODetails, setExistingSEODetails] = useState<any>(null);

  useEffect(() => {
    if (seoDrawerVisible && existingSEODetails?.tags?.length) {
      // Map API tags to { label, value } format for Select
      const prefilledTags = existingSEODetails.tags.map((tag: string) => ({
        label: tag,
        value: tag, // ✅ Keep value same as label for Select component
      }));

      // ✅ Set prefilled tags in the form when drawer opens
      form.setFieldsValue({ tags: prefilledTags });

      // ✅ Update selected tags state
      setSelectedTags(prefilledTags.map((tag: any) => tag.value));
    }
  }, [seoDrawerVisible, existingSEODetails])

  const handleOpenSeoDrawer = async (selectedStoryID: any) => {
    setSeoDrawerVisible(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${selectedStoryID}/seo`,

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
        const seoData = response.payload[0];
        setExistingSEODetails(seoData)


        form.setFieldsValue({
          url: seoData.slug || null, // ✅ Fixed: Uses shortenURL directly
          metaTitle: seoData.metaTitle || null,
          keywords: seoData.metaKeyword || null, // ✅ Convert array to string
          metaDescription: seoData.metaDesc || null,
          standout: seoData.metaStandout !== null ? seoData.metaStandout : null, // ✅ Ensures 0 or 1 is set
        });


      }

    } catch (error: any) {
      // error
      //   ?.split(",")
      //   .map((e: string) => e.trim())
      //   .forEach((err: string) => message.error(err));
    }
  };

  const handleSaveSEO = async () => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem("CMS_TOKEN");

      if (!token) {
        message.error("Authentication failed. Please log in again.");
        return;
      }

      if (!selectedStoryID) {
        message.error("No valid category selected for SEO update");
        return;
      }
      const processedTags = values.tags?.map((tag: any) => {
        // If it's a new tag (created from input), tag will be a string (like "sanny deol")
        if (typeof tag === "string") {
          return tag; // Use directly
        }
        // If it's an object (label/value), use either label or value depending on what you want
        return tag.label || tag.value;
      });

      const requestData = {
        metaTitle: values.metaTitle,
        metaDesc: values.metaDescription || null,
        metaKeyword: values.keywords || [],
        metaStandout: values.standout ?? null,
        tags: processedTags || []

      };


      const apiUrl = `article/${selectedStoryID}/update/seo`; // ✅ Correct SEO API Endpoint

      const response = await featuredFetch<ApiResult<any>>({
        input: apiUrl,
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
        message.success(response.message || "SEO data updated successfully!");


        setSeoDrawerVisible(false); // ✅ Close Drawer
      } else {
        message.error(
          response?.message || "Something went wrong. Please try again."
        );
      }
    } catch (error: any) {
      error
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    }
  };



  const [isModalOpen, setIsModalOpen] = useState(false);
  const EnglishTitleslug = slugify(existingArticleDetails?.title);
  const primarycategory = slugify(selectedPrimaryCategoryEng);
  const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL;
  const previewUrl = `${portalUrl}/${primarycategory}/${EnglishTitleslug}-${selectedStoryID}.html?mode=preview`;
  // const previewUrl = `https://www.satyahindi.com/india/cji-gavai-commendable-decision-i-will-not-take-any-government-post-after-retirement-145397.html?mode=preview`;


  // Reverse time
  const [apiTime, setApiTime] = useState<moment.Moment | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [countdownVisible, setCountdownVisible] = useState(false);

  // Dummy API time set on mount - 1 minute from now

  useEffect(() => {
    console.log("1")
    setApiTime(moment().add(1 / 4, "minutes"));
    // when api data are come the is apply
    // setApiTime(moment(data.publishTime));
  }, [isModalOpen]);


  useEffect(() => {
    if (apiTime) {
      const diff = apiTime.diff(moment(), "seconds");
      if (diff > 0) {
        setTimeLeft(diff);
        setCountdownVisible(true);
      }
    }
  }, [apiTime]);

  useEffect(() => {
    if (!countdownVisible || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCountdownVisible(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [countdownVisible]);

  const formatTime = (seconds: number) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };
  const handleModalClose = () => {
    setIsModalOpen(false);
    // Reset all countdown related states
    setApiTime(null);
    setTimeLeft(0);
    setCountdownVisible(false);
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

  const handleRowSelection = (fieldId: string, article: Article) => {
    setSelectedArticlesMap(prev => {
      const currentSelected = prev[fieldId] || [];

      const exists = currentSelected.find(a => a.id === article.id);

      let updated;
      if (exists) {
        updated = currentSelected.filter(a => a.id !== article.id);
      } else {
        updated = [...currentSelected, article];
      }

      return {
        ...prev,
        [fieldId]: updated
      };
    });
  };




  const getColumns = (fieldId: string): ColumnsType<Article> => [

    {
      title: "#",
      dataIndex: "id",
      key: "id",
      width: "7%",
      render: (_: any, record: Article) => {
        const selectedList = selectedArticlesMap[fieldId];
        const recordId = Number(record.id);

        const isChecked = selectedList?.some((a) => {
          const selectedId = Number(a.id); // normalize ID
          return selectedId === recordId;
        });

        return (
          <Checkbox
            checked={isChecked}
            onChange={() => handleRowSelection(fieldId, record)}
          />
        );
      }
    }
    ,


    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "60%",
      render: (_, record: any) => {
        // ✅ Sirf available values ko filter karke join karein
        const details = [
          record.ID,
          record.lastModifiedOn,
          record.categoryNameLng,
          record.categoryName,
          record.storyType,
          record.writerName,
        ]
          .filter(Boolean)
          .join(" | ");

        return (
          <div className="flex items-center gap-3">
            <img
              src={record.picture}
              alt="News image"
              className="w-24  rounded-md object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
              }}
            />
            <div>
              <div className="font-semibold text-gray-600">{record.titleLng}</div>
              <div className="text-gray-600">{record.title}</div>
              {details && <div className="text-gray-800 mt-2 text-xs font-semibold">{details}</div>}


            </div>
          </div>
        );
      },
    },
    // {
    //   title: "Last Modified On",
    //   dataIndex: "lastModifiedOn",
    //   key: "lastModifiedOn",
    //   width: "20%",
    //   align: "center",
    // },



    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: "20%",
      align: "center",
      render: (_, record) => {
        const isPublished = record.status === "Published";
        const isScheduled = record.status === "Scheduled";

        const bgColor = isPublished
          ? "bg-green-100 text-green-700 border-green-300"
          : isScheduled
            ? "bg-yellow-100 text-yellow-700 border-yellow-300"
            : "bg-orange-100 text-orange-700 border-orange-300";

        const displayDate = isPublished
          ? record.publishedDate
          : isScheduled
            ? record.scheduleDate
            : record.draftedDate;
        return (
          <span className={`p-1  text-xs text-center   border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
            {record.status}
            {displayDate && <span className="  text-gray-600   ">{displayDate}</span>}
          </span>
        );
      },
    },

  ];

  return (
    <div className=" py-4 pl-4 bg-white  rounded-md " ref={formTopRef}>
      <div className=' font-semibold text-gray-600 flex gap-10'>
        <div className="mb-10 font-semibold text-red-600 underline">Edit Post</div>
        <div className="">
          <Link to={`/editorial/articles-news/correction-log?storyId=${selectedStoryID}`}
          >
            Correction Log
          </Link>
        </div>
        <div className="cursor-pointer hover:text-blue-400"
          onClick={() => handleOpenSeoDrawer(selectedStoryID)}
        >
          Manage SEO
        </div>
      </div>

      {/* Manage SEO form */}
      <Drawer
        placement="right"
        width="50%"
        onClose={handleCloseSeoDrawer}
        open={seoDrawerVisible}
        maskClosable={false}
      >
        <div className=" ">
          <div className="text-red-600 mb-5 font-semibold">Manage SEO</div>

          <Form
            form={form}
            layout="vertical"
            initialValues={{
              standout: 0, // Number
            }}
          >

            {/* Page URL */}

            <Form.Item label="Page URL" name="url" >
              <Input disabled placeholder="" />
            </Form.Item>

            <div className='grid grid-cols-2 gap-4'>
              {/* Meta Title */}
              <Form.Item label="Meta Title" name="metaTitle">
                <Input placeholder="Enter meta title" />
              </Form.Item>

              <Form.Item label="Is standout article?" name="standout">
                <Select>
                  <Select.Option value={1}>Yes</Select.Option>
                  <Select.Option value={0}>No</Select.Option>
                </Select>
              </Form.Item>
            </div>

            {/* Description */}
            <Form.Item label="Description" name="metaDescription">
              <Input placeholder="Enter description" />
            </Form.Item>

            {/* Keywords */}
            <Form.Item label="Keywords" name="keywords">
              <Select
                mode="tags"
                placeholder="Enter keywords and type Comma to make tag"
                tokenSeparators={[","]} // ✅ Allows tag creation on comma
                onInputKeyDown={(e) => {
                  if (e.key === "Enter") {
                    // ✅ Block Enter only if input is empty
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}

              />
            </Form.Item>


            {/* Tags */}


            <Form.Item label="Tags (Only English)" name="tags">

              {/* <Select
                mode="tags"
                showSearch
                placeholder="Type at least 3 letters... (only in english) and type Comma to make tag"
                value={selectedTags?.map((id: any) => {
                  const tag: any = tags.find((t: any) => t.value === id);
                  return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                })}
                labelInValue
                onChange={(value: any) => {
                  // Process the values to handle both new and existing tags
                  const processedValues = value.map((item: any) => {
                    // Check if this is a completely new tag (not in our tags array)
                    const existingTag = tags.find((tag: any) => tag.value === item.value);
                    if (!existingTag && item.value) {
                      // For new tags, make the label and value the same
                      return {
                        label: item.value,
                        value: `new-${item.value}` // Add prefix to identify new tags
                      };
                    }
                    return item;
                  });

                  setSelectedTags(processedValues);
                  setSearchText("");
                  setTags([]);
                }}
                onSearch={(value) => {
                  setSearchText(value);
                  debouncedFetchTags(value);
                }}
                options={tags}
                filterOption={false}
                tokenSeparators={[',']}
                loading={loading}
                onInputKeyDown={(e) => {
                  if (e.key === "Enter") {
                    // ✅ Block Enter only if input is empty
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
                notFoundContent={searchText.length < 3 ? null : undefined}
              /> */}
              <Select
                mode="tags"
                showSearch
                placeholder="Type at least 3 letters... (only in english) and type Comma to make tag"
                value={selectedTags?.map((id: any) => {
                  const tag: any = tags.find((t: any) => t.value === id);
                  return tag ? { label: tag.label, value: tag.value } : { label: id, value: id };
                })}
                labelInValue
                onChange={(value: any) => {
                  const processedValues = value.map((item: any) => {
                    const existingTag = tags.find((tag: any) => tag.value === item.value);
                    if (!existingTag && item.value) {
                      return {
                        label: item.value,
                        value: `new-${item.value}`,
                      };
                    }
                    return item;
                  });

                  setSelectedTags(processedValues);
                  setSearchText("");
                  setTags([]);
                }}
                onSearch={(value) => {
                  setSearchText(value);
                  debouncedFetchTags(value);
                }}
                options={searchText ? filteredTags : tags}
                filterOption={false}
                tokenSeparators={[',']}
                onInputKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
                loading={loading}
                notFoundContent={searchText.length < 3 ? null : undefined}
              />
            </Form.Item>




            {/* Save Button */}
            <Form.Item>
              <div className="btn w-fit cursor-pointer" onClick={handleSaveSEO}>
                Save
              </div>
            </Form.Item>
          </Form>
        </div>
      </Drawer>



      {/* Edit post form */}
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
            <Form.Item
              label="Description" name="description"
              rules={[
                {
                  required: selectedStoryType !== 2,
                  message: 'Please enter description',
                },
              ]}
            >

              <CustomEditor
                value={description}
                onChange={(val) => setDescription(val)}
              />
            </Form.Item>

            {/* Synopsis */}
            <Form.Item label="Synopsis" name="synopsis" className='mb-12'
              rules={[
                {
                  required: selectedStoryType !== 2,
                  message: 'Please enter synopsis',
                },
              ]}             >

              <CustomEditor
                value={synopsis}
                onChange={(val) => setSynopsis(val)}
              />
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
                  placeholder="Enter video URL (YouTube, Vimeo and Dailymotion )"
                  value={leadVideoURL}
                  onChange={(e) => {
                    setLeadVideoURL(e.target.value);
                    form.setFieldsValue({ leadVideoURL: e.target.value });
                  }}
                />
              </Form.Item>
            )}


            {selectedStoryType === 3 && leadVideoURL && (

              <div className="my-4">

                {isSupportedVideo(leadVideoURL) ? (
                  <iframe
                    src={getEmbedUrl(leadVideoURL)}
                    title={videoDetails.mediaTitle || "Video Preview"}
                    className="w-full min-h-96 rounded-lg shadow-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="text-red-500 font-medium -mt-4  ">
                    Invalid or unsupported video URL. Please enter only youtube, vimeo, dailymotion video url                  </div>
                )}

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
                            onClick={(e) => {
                              e.preventDefault()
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
                                    className="px-4 py-2 cursor-pointer hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
                                    onClick={(e) => { e.preventDefault(), addField(sub.key, sub.label) }}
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
                    <div className='flex items-center  '>
                      <div className="h-4 w-[1px] bg-gray-300 "></div>
                      {/* <Tooltip title="Save"> */}

                      <Form.Item shouldUpdate={false} className='mb-0 '>
                        <Dropdown overlay={addHandler} trigger={["hover"]}>
                          <div className=" text-green-600 hover:bg-gray-200 rounded-md p-2 px-4 mx-1 cursor-pointer"

                            onClick={(e) => e.stopPropagation()}>
                            <GiSave className="text-xl" />
                          </div>
                        </Dropdown>
                      </Form.Item>
                      {/* </Tooltip> */}

                    </div>
                  </div>
                </div>
              </Form.Item>

              <div className="mt-4 rounded-lg ">
                {selectedFields.map((field) => (
                  <>
                    <div key={`container-${field.id}`} ref={(el) => { fieldRefs.current[field.id] = el }} className="relative w-full flex flex-col bg-white rounded-lg mb-2 mt-12   ">

                      <div className='relative w-full'>
                        <div className='flex justify-between items-center '>
                          <h2 className="text-md text-gray-700 mb-2 font-semibold capitalize">
                            {field.label}
                          </h2>
                        </div>


                        {field.key === "paragraph" && (
                          <ErrorBoundary>
                            <Form.Item key={`paragraph-${field.id}`} name={`paragraph-${field.id}`}
                            >
                              <CustomEditor
                                value={field.value || ""}
                                onChange={(val) =>
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id ? { ...f, value: val } : f
                                    )
                                  )
                                }
                              />
                            </Form.Item>
                          </ErrorBoundary>
                        )}



                        {field.key === "image" && (
                          <>

                            <div className="flex items-center gap-2">
                              <Form.Item key={`image-${field.id}`} name={`image-${field.id}`}
                                className="w-full mb-3">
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
                                className="border px-2 py-1  hover:border-red-500 hover:text-red-700 rounded mb-3"

                                onClick={(e) => {
                                  e.preventDefault()
                                  setOpen(true);
                                  setActiveBrowse(true);
                                  setActiveFieldId(field.id);
                                  setFileType("image"); // 👈
                                  fetchmedia("image");  // 👈
                                }}

                              >
                                Browse
                              </button>
                            </div>

                            {/* 
                            <Form.Item key={`imageTitle-${field.id}`} name={`imageTitle-${field.id}`} className=' mb-3 '>
                              <Input
                                placeholder="Title of image"
                                value={field.imageTitle || ""}

                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>
                            <Form.Item key={`altText-${field.id}`} name={`altText-${field.id}`} className=' mb-3 '>
                              <Input
                                placeholder="Alt Text of image"
                                value={field.altText || ""}
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item> */}

                            <Form.Item key={`caption-${field.id}`} name={`caption-${field.id}`} className=' mb-3 '>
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
                                  className="w-full rounded-lg shadow-lg "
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
                              <div className="mt-4 w-full h-96   ">
                                {/* {isYouTube(field.value) ? (
                                  <iframe
                                    src={getEmbedUrl(field.value)}
                                    title="Video Preview"
                                    className="w-full min-h-96  rounded-lg shadow-lg"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                ) : (
                                  <video
                                    src={field.value}
                                    controls
                                    className="w-full min-h-96   rounded-lg shadow-lg"
                                  />
                                )} */}
                                {isSupportedVideo(field.value) ? (
                                  <iframe
                                    src={getEmbedUrl(field.value)}
                                    title={videoDetails.mediaTitle || "Video Preview"}
                                    className="w-full min-h-96 rounded-lg shadow-lg"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                ) : (
                                  <div className="text-red-500 font-medium -mt-4  ">
                                    Invalid or unsupported video URL. Please enter only youtube, vimeo, dailymotion video url                  </div>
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
                              <ErrorBoundary>
                                <FacebookEmbed url={field.value} className='flex justify-center items-center' key={field.value} />
                              </ErrorBoundary>
                            )}
                          </>
                        )}


                        {field.key === "twitter" && (
                          <>


                            <Form.Item key={field.id} name={`twitter-${field.id}`}>
                              <Input
                                placeholder="Enter Twitter URL..."
                                value={field.value}
                                onChange={(e) => {
                                  const val = e.target.value;

                                  // Update field value
                                  setSelectedFields((prevFields) =>
                                    prevFields.map((f) =>
                                      f.id === field.id
                                        ? { ...f, value: val, embedHtml: val ? f.embedHtml : undefined }
                                        : f
                                    )
                                  );

                                  // Also set the debounced object with id and value
                                  setTwitterUrl({ id: field.id, url: val });
                                }}
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                              />
                            </Form.Item>
                            {selectedFields.find(f => f.id === field.id)?.loading && <div>Loading tweet...</div>}

                            {field.embedHtml && (
                              <ErrorBoundary>
                                <div
                                  className="twitter-embed"
                                  dangerouslySetInnerHTML={{ __html: field.embedHtml }}
                                />
                              </ErrorBoundary>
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
                              <ErrorBoundary>
                                <InstagramEmbed url={field.value} width={500} key={field.value} />
                              </ErrorBoundary>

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
                                  onClick={(e) => { setOpen(true); setActiveBlockQuote(true); e.preventDefault(); setActiveBlockQuoteFieldId(field.id) }}
                                >
                                  Blockquote Image
                                </button>
                              </div>

                              {field.image && (
                                <div className="mt-4" key={`blockQuoteimg-preview-${field.id}`}>
                                  <img
                                    src={field.image}
                                    alt="Selected Preview"
                                    className="w-full rounded-lg shadow-lg "
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        )}


                        {field.key === "latest-news" && (
                          <Form.Item key={`latest-news-${field.id}`} name={`latest-news-`}>
                            <Input
                              type="text"
                              placeholder="Enter heading"
                              value={field.value} // ✅ Unique value per field
                              defaultValue="ताज़ा ख़बरें
"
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
                          <Form.Item key={`category-news-${field.id}`}
                            name={`category-news-`}
                          >
                            <Input
                              type="text"
                              placeholder="Enter heading"
                              value={field.value || (selectedPrimaryCategory
                                && `${selectedPrimaryCategory} से और खबरें`
                              )}


                              defaultValue={
                                selectedPrimaryCategory
                                  ? `${selectedPrimaryCategory} से और खबरें`
                                  : "Choose.. से और खबरें"
                              }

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
                          <Form.Item key={`most-read-news-${field.id}`} name={`most-read-news-`}>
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


                        {field.key === "video-news" && (
                          <>

                            <div className="flex items-center gap-2">
                              <Form.Item key={`videoNews-${field.id}`} name={`videoNews-${field.id}`}
                                className="w-full">
                                <Input
                                  defaultValue="वीडियो न्यूज़"
                                  value={field.videonewsTitle || ""}
                                  onChange={(e) =>
                                    setSelectedFields((prevFields) =>
                                      prevFields.map((f) =>
                                        f.id === field.id ? { ...f, videonewsTitle: e.target.value } : f
                                      )
                                    )
                                  }
                                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                />
                              </Form.Item>

                              <button
                                className="border px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
                                onClick={(e) => {
                                  e.preventDefault()
                                  setDrawerType("video-news");
                                  setDrawerVisible(true);
                                  setActiveDrawerFieldId(field.id);
                                  fetchArticles(
                                    field.id,
                                    1,
                                    pageSize[field.id] || 15,
                                    search[field.id] || "",
                                    category[field.id] || "",
                                    author[field.id] || "",
                                    startDate[field.id] || "",
                                    endDate[field.id] || "",
                                    3
                                  );
                                }}
                              >
                                Browse
                              </button>

                            </div>




                            <Form.Item key={`title-${field.id}`} name={`title-${field.id}`}>
                              <div className="min-h-[30px] border border-gray-300 rounded-md px-2 py-1 flex flex-wrap gap-1 bg-white">
                                {(selectedVideosMap[field.id] || []).map((video, index) => (
                                  <div
                                    key={index}
                                    className="bg-gray-100 px-2 py-1 rounded text-xs flex justify-center items-center gap-1"
                                  >
                                    <span>{video.title}</span>
                                    <div
                                      onClick={() => {
                                        setSelectedVideosMap((prev) => ({
                                          ...prev,
                                          [field.id]: prev[field.id].filter((_, i) => i !== index),
                                        }));
                                      }}
                                      className="hover:text-red-500 cursor-pointer"
                                    >
                                      <span className="text-lg font-bold text-red-800">&times;</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </Form.Item>


                          </>
                        )}


                        {field.key === "related-news" && (
                          <>
                            <div className='flex items-center gap-2'>
                              <Form.Item key={`relpost-${field.id}`} name={`relpost-${field.id}`} className='w-full'>
                                <Input
                                  type="text"
                                  value={field.relPostTitle}
                                  defaultValue="सम्बंधित खबरें"
                                  onChange={(e) =>
                                    setSelectedFields((prevFields) =>
                                      prevFields.map((f) =>
                                        f.id === field.id ? { ...f, relPostTitle: e.target.value } : f
                                      )
                                    )
                                  }
                                  className="border  rounded w-full "
                                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                />
                              </Form.Item>

                              <button
                                className="border px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
                                onClick={(e) => {
                                  e.preventDefault()
                                  setDrawerType("related-news");
                                  setDrawerVisible(true);
                                  setActiveDrawerFieldId(field.id);
                                  fetchArticles(
                                    field.id,
                                    1,
                                    pageSize[field.id] || 10,
                                    search[field.id] || "",
                                    category[field.id] || "",
                                    author[field.id] || "",
                                    startDate[field.id] || "",
                                    endDate[field.id] || "",
                                    drawerType === "video-news" ? 3 : storyTypeFilter[field.id]
                                  );
                                }}
                              >
                                Browse
                              </button>


                            </div>

                            <Form.Item key={`title-${field.id}`} name={`title-${field.id}`}>
                              <div className="min-h-[30px] border border-gray-300 rounded-md px-2 py-1 flex flex-wrap gap-1 bg-white">
                                {(selectedArticlesMap[field.id] || []).map((article, index) => (


                                  <div
                                    key={index}
                                    className="bg-gray-100 px-2 py-1 rounded text-xs flex items-center gap-1"
                                  >


                                    <span>{article.titleLng}</span>
                                    <div
                                      onClick={() => {
                                        setSelectedArticlesMap((prev) => ({
                                          ...prev,
                                          [field.id]: prev[field.id].filter((_, i) => i !== index),
                                        }));
                                      }}
                                      className="hover:text-red-500 cursor-pointer"
                                    >
                                      <span className="text-lg  font-bold text-red-800">&times;</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </Form.Item>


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
                                  onClick={(e) => {
                                    e.preventDefault()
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
                                          className="px-4 py-2 cursor-pointer hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
                                          onClick={(e) => { e.preventDefault(); addField(sub.key, sub.label, field.id) }}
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

                        <div className='flex items-center  '>
                          <div className="h-4 w-[1px] bg-gray-300 "></div>
                          {/* <Tooltip title="Save"> */}

                          <Form.Item shouldUpdate={false} className='mb-0 '>
                            <Dropdown overlay={addHandler} trigger={["hover"]}>
                              <div className=" text-green-600 hover:bg-gray-200 rounded-md p-2 px-4 mx-1  cursor-pointer    "

                                onClick={(e) => e.stopPropagation()}>
                                <GiSave className="text-xl" />
                              </div>
                            </Dropdown>
                          </Form.Item>
                          {/* </Tooltip> */}

                        </div>
                        <div className='flex items-center'>
                          <div className="h-4 w-[1px] bg-gray-300 "></div>
                          <Tooltip title="Delete ">
                            <button
                              className="text-red-500 hover:bg-gray-200 rounded-md p-2 px-4 mx-1"
                              onClick={(e) => { e.preventDefault(); removeField(field.id) }}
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

          <NewsSelectionDrawer
            drawerType={drawerType}
            drawerVisible={drawerVisible}
            activeDrawerFieldId={activeDrawerFieldId}
            search={search}
            page={page}
            pageSize={pageSize}
            category={category}
            author={author}
            startDate={startDate}
            endDate={endDate}
            storyTypeFilter={storyTypeFilter}
            data={data}
            totalRecords={totalRecords}
            selectedVideosMap={selectedVideosMap}
            categories={categories}
            writerDropdown={writerDropdown}
            storyType={storyType}
            resetFilters={resetFilters}
            setData={setData}
            setPage={setPage}
            setPageSize={setPageSize}
            setDrawerVisible={setDrawerVisible}
            setActiveDrawerFieldId={setActiveDrawerFieldId}
            setDrawerType={setDrawerType}
            setSearch={setSearch}
            setCategory={setCategory}
            setAuthor={setAuthor}
            setStoryTypeFilter={setStoryTypeFilter}
            setSelectedVideosMap={setSelectedVideosMap}
            fetchArticles={fetchArticles}
            handleStoriesDateChange={handleStoriesDateChange}
            getColumns={getColumns}
            getEmbedUrl={getEmbedUrl}
          />


          <div className="w-[25%] h-screen   overflow-y-auto  pr-4 sticky top-0  "  >
            <div className='w-full flex flex-col justify-center items-center  place-self-center '>

              <div className={`grid ${isPublished ? 'grid-cols-2' : 'grid-cols-1'} gap-4 w-full`}>
                <div className=''>
                  <Form.Item shouldUpdate={false}>
                    <Dropdown overlay={addHandler} trigger={["click"]}>
                      <div className="btn cursor-pointer w-full"

                        onClick={(e) => e.stopPropagation()}>
                        Save <IoIosArrowDown className='' />
                      </div>
                    </Dropdown>
                  </Form.Item>
                </div>
                {/* <div className=''>
                  <Form.Item>

                    <Popconfirm
                      title={isPublished ? "Are you sure you want to Unpublish this story" : "Are you sure you want to publish this story"}
                      onConfirm={isPublished ? handleUnpublish : handlePublish}
                      okText="Yes"
                      cancelText="No"
                      okButtonProps={{ danger: true }}
                    >
                      <div className="btn cursor-pointer w-full">
                        {isPublished ? "Unpublish" : "Publish"}
                      </div>
                    </Popconfirm>
                  </Form.Item>
                </div> */}
                {isPublished && (
                  <div className="">
                    <Popconfirm
                      title="Are you sure you want to Unpublish this story?"
                      onConfirm={handleUnpublish}
                      okText="Yes"
                      cancelText="No"
                      okButtonProps={{ danger: true }}
                    >
                      <div className="btn cursor-pointer">
                        Unpublish
                      </div>
                    </Popconfirm>
                  </div>
                )}

              </div>


              {/* {!isPublished ?
                <Form.Item label="Publish Time" name="publishTime" className='w-full'>

                  <ConfigProvider>
                    <MomentDatePicker
                      className="w-full"
                      showTime={{ format: 'HH:mm:ss' }}
                      format={dateFormat}
                      onChange={handleDateChange}
                      value={publishTime}
                      allowClear={false}
                      onOpenChange={(open) => {
                        // When opening, pause live
                        if (open && autoUpdate) {
                          setAutoUpdate(false);
                        }

                        // When closing, if user didn’t change anything, resume auto
                        if (!open && autoUpdate === false) {
                          // Check if publishTime is still "now" (i.e., no change)
                          const now = moment();
                          const isStillNow = publishTime.isSame(now, 'second'); // can be 'minute' for softer match
                          if (isStillNow) {
                            setAutoUpdate(true);
                          }
                        }
                      }}
                      disabledDate={(current) =>
                        current ? current.isBefore(moment().startOf('day')) : false
                      }
                      disabledTime={(current) => {
                        const now = moment();
                        if (current && current.isSame(now, 'day')) {
                          return {
                            disabledHours: () =>
                              Array.from({ length: now.hour() }, (_, i) => i),
                            disabledMinutes: (hour: number) =>
                              hour === now.hour()
                                ? Array.from({ length: now.minute() }, (_, i) => i)
                                : [],
                            disabledSeconds: (hour: number, minute: number) =>
                              hour === now.hour() && minute === now.minute()
                                ? Array.from({ length: now.second() }, (_, i) => i)
                                : [],
                          };
                        }
                        return {};
                      }}
                    />


                  </ConfigProvider>


                </Form.Item>
                :
                <div className="mb-4 border p-1 w-full bg-secondary text-white font-semibold text-xs rounded-md flex flex-col  justify-center items-center">

                  Published on

                  <span className='font-medium '>
                    {isPublished && existingArticleDetails.timestamps.publishedOn !== 0 ? existingArticleDetails.timestamps.publishedOn
                      : "-/-/-"}
                  </span>
                </div>

              } */}
              {isPublished &&

                <div className="mb-4 border p-1 w-full bg-secondary text-white font-semibold text-xs rounded-md flex flex-col  justify-center items-center">
                  Published on
                  <span className='font-medium '>
                    {isPublished && existingArticleDetails.timestamps.publishedOn !== 0 ? existingArticleDetails.timestamps.publishedOn
                      : "-/-/-"}
                  </span>
                </div>

              }

              <div className='w-full'>

                {/* <Form.Item>
                  <button
                    className="flex justify-center items-center gap-2 bg-tertiary p-2 w-full px-12 font-semibold text-white rounded-md"
                    onClick={(e) => {
                      e.preventDefault()
                      const portalUrl = (import.meta as any).env.VITE_BASE_PORTAL_URL; // Access from environment variable
                      window.open(`${portalUrl}/${primarycategory}/${EnglishTitleslug}-${selectedStoryID}.html?mode=preview`, '_blank');
                    }}
                  >
                    Preview Story
                    <IoMdEye />
                  </button>
                </Form.Item> */}
                <Form.Item className=''>
                  <button
                    className="flex justify-center items-center gap-2 bg-tertiary p-2 w-full px-12 font-semibold cursor-pointer text-white rounded-md"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsModalOpen(true);
                    }}
                  >
                    Preview Story
                    <IoMdEye />
                  </button>
                </Form.Item>


                <Modal
                  open={isModalOpen}
                  footer={null}
                  onCancel={handleModalClose}  // Changed to use handleModalClose
                  closable={!countdownVisible || isPublished} // ✅ updated condition
                  width="90%"
                  maskClosable={false}
                  style={{ top: 15, height: "90vh", padding: 0 }}
                  bodyStyle={{
                    height: "calc(100vh - 75px)", // Total modal height minus some margin
                    padding: 0, display: "flex", flexDirection: "column"
                  }} // Important
                >


                  {/* <div className="px-4 py-2 border-b  flex items-center">
                    <div className="relative w-[80%] ">
                      <IoIosLink  size={20}  className='absolute inset-y-0 left-2 top-2 p-1  flex items-center  bg-gray-100 rounded-full text-black text-md' />
                      <input
                        type="text"
                        value={previewUrl}
                        readOnly
                        className="w-full text-sm pl-9 pr-3 py-2 rounded-full border border-gray-300 bg-gray-300 text-gray-800 font-semibold shadow-inner"
                      />
                    </div>
                  </div> */}

                  <div className="flex  items-center justify-between border-b px-4 h-14 relative">

                    {/* <div className="text-xl font-semibold text-gray-600">
                      Preview Story
                    </div> */}

                    <div className="py-2  w-[60%] flex items-center">
                      <div className="relative w-full">
                        <IoIosLink size={20} className='absolute inset-y-0 left-2 top-2 p-1  flex items-center  bg-gray-100 rounded-full text-black text-md' />
                        <input
                          type="text"
                          value={previewUrl}
                          readOnly
                          className="w-full text-sm pl-9 pr-3 py-2 rounded-full border border-gray-300 bg-gray-300 text-gray-800 font-semibold shadow-inner"
                        />
                      </div>
                    </div>

                    {/* <div className="flex justify-center items-center gap-4 mr-10">

                      {countdownVisible ? (

                        <div className="flex items-center gap-2 bg-red-200 border border-red-500 text-red-700 px-4 py-2 rounded-xl shadow animate-pulse duration-[3000ms]">
                          <IoMdTime className="text-xl text-red-700" />
                          <span className="text-base font-semibold">
                            Publishing available in:{" "}
                            <span className="font-bold text-red-800">{formatTime(timeLeft)}</span>
                          </span>
                        </div>

                      ) : (
                        <>

                          <Form.Item
                            name="publishTime"
                            className="w-full mb-0"
                          >
                            <ConfigProvider>
                              <MomentDatePicker
                                className=""
                                showTime={{ format: "HH:mm:ss" }}
                                format={dateFormat}
                                value={publishTime}
                                onChange={handleDateChange}
                                allowClear={false}
                              />
                            </ConfigProvider>
                          </Form.Item>

                          <Popconfirm
                            title="Are you sure you want to publish this story?"
                            onConfirm={() => {
                              if (publishChecks.length === totalChecklistLength) {
                                handlePublish();
                              } else {
                                message.warning("Please complete all checklist items before publishing.");
                              }
                              setPublishChecks([]);
                            }}
                            okText="Yes"
                            cancelText="No"
                            okButtonProps={{ danger: true }}
                            description={
                              <Checkbox.Group
                                options={publishChecklist}
                                value={publishChecks}
                                onChange={(checkedValues) => setPublishChecks(checkedValues)}
                                className="flex flex-col gap-1 accent-red-600"
                              />
                            }
                          >
                            <div className="btn cursor-pointer">Publish</div>
                          </Popconfirm>
                        </>

                      )}

                      
                    </div> */}

                    <div className="flex justify-center items-center gap-4 mr-10">
                      {
                        !isPublished && (
                          countdownVisible ? (
                            <div className="flex items-center gap-2 bg-red-200 border border-red-500 text-red-700 px-4 py-2 rounded-xl shadow animate-pulse duration-[3000ms]">
                              <IoMdTime className="text-xl text-red-700" />
                              <span className="text-base font-semibold">
                                Publishing available in:{" "}
                                <span className="font-bold text-red-800">{formatTime(timeLeft)}</span>
                              </span>
                            </div>
                          ) : (
                            <>
                              <Form.Item
                                name="publishTime"
                                className="w-full mb-0"
                              >
                                <ConfigProvider>
                                  <MomentDatePicker
                                    className=""
                                    showTime={{ format: "HH:mm:ss" }}
                                    format={dateFormat}
                                    value={publishTime}
                                    onChange={handleDateChange}
                                    allowClear={false}
                                  />
                                </ConfigProvider>
                              </Form.Item>

                              <Popconfirm
                                title="Are you sure you want to publish this story?"
                                onConfirm={() => {
                                  if (publishChecks.length === totalChecklistLength) {
                                    handlePublish();
                                  } else {
                                    message.warning("Please complete all checklist items before publishing.");
                                  }
                                  setPublishChecks([]);
                                }}
                                okText="Yes"
                                cancelText="No"
                                okButtonProps={{ danger: true }}
                                description={
                                  <Checkbox.Group
                                    options={publishChecklist}
                                    value={publishChecks}
                                    onChange={(checkedValues) => setPublishChecks(checkedValues)}
                                    className="flex flex-col gap-1 accent-red-600"
                                  />
                                }
                              >
                                <div className="btn cursor-pointer">Publish</div>
                              </Popconfirm>
                            </>
                          )
                        )
                      }
                    </div>


                  </div>


                  {/* Iframe container */}
                  <div style={{ flexGrow: 1 }}>
                    <iframe
                      src={previewUrl}
                      width="100%"
                      height="100%"
                      style={{ border: "none", width: "100%", height: "100%" }}
                    />
                  </div>
                </Modal>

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
                  const categoryNameEnglish = selectedCategory ? selectedCategory.primaryCategoryName : "";

                  setSelectedPrimaryCategory(categoryNameHindi as any);
                  setSelectedPrimaryCategoryEng(categoryNameEnglish as any);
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
                  <button className='flex w-full  pr-2 justify-end  hover:text-red-500  p-1 rounded-full   ' onClick={(e) => { e.preventDefault(); removeReporter(rep.id) }}>
                    <MdDeleteForever size={15} />
                  </button>
                )}
                <Form.Item label="Reporter/Source" name={`reporter-${rep.id}-${idx}`} rules={[{ required: true, message: 'Reporter is required' }]} className='mb-4' >

                  <Select placeholder="Choose..."
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    filterOption={(input: string, option: any) => {
                      // option?.label?.toLowerCase().includes(input.toLowerCase())
                      const normalizedInput = input.toLowerCase().replace(/\s+/g, ""); // Remove spaces from input
                      const normalizedLabel = option?.label?.toLowerCase().replace(/\s+/g, "");
                      return normalizedLabel.includes(normalizedInput);

                    }}
                    onChange={(value) => handleReporterAmountChange(value, rep.id, idx)}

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

                <Form.Item label="Contribution Amount" name={`contributionAmount-${rep.id}-${idx}`} className='' >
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

                {/* <Form.Item name={`skipByline-${rep.id}-${idx}`} valuePropName="checked">
                  <Checkbox className='font-semibold text-gray-600'>Skip Byline</Checkbox>
                </Form.Item> */}

              </div>
            ))}

            <Form.Item>
              <div className='btn w-fit cursor-pointer' onClick={addReporter}>
                Add Reporter
              </div>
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
                }
                onChange={handleTranslatorAmountChange}

              >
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
            <Drawer width="55%" placement="right"
              onClose={() => {
                setOpen(false);
                handleImageClear();
              }}
              open={open}
              maskClosable={false}
            >

              {fileType === "image" ? (

                <>
                  <div
                    className={`p-6 border-2 rounded-md border-gray-300 bg-gray-50 hover:border-red-500 border-dashed transition duration-200`}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop} // Updated handler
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
                        <PlusOutlined className="mr-2" />
                        Upload Image
                      </label>
                      <input
                        id="fileInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange} // Updated handler
                      />
                    </div>
                  </div>

                  <Modal
                    title="Upload Image"
                    visible={uploadModalVisible}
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
                                className="flex justify-center  px-4 py-1 border border-gray-400 text-gray-800  rounded cursor-pointer hover:border-gray-700"
                              >
                                Change Image
                              </label>
                              <input
                                id="modalFileInput"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange} // You can reuse the same handler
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

                          {/* <Form.Item
                                            label="Description"
                                            name="description"
                                        >
                                            <Input.TextArea rows={3} placeholder="Enter description" />
                                        </Form.Item> */}
                        </Form>

                        <div className="flex  gap-3">

                          <button
                            onClick={handleUpload}
                            className="btn"
                            disabled={isUploading} // AntD ka loading nahi chalega yaha, use disabled karein
                          >
                            {isUploading ? <Spin indicator={whiteLoaderIcon} /> : 'Save'}
                          </button>

                        </div>

                      </div>
                    </div>
                  </Modal>
                </>
              ) : (
                null
              )}



              <div className={fileType === "image" ? "mt-20" : ""}>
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

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {mediaList.length > 0 ? (
                    mediaList.map((media: any, index: number) => (
                      <div
                        key={index}
                        className="relative border border-gray-300 rounded-md overflow-hidden shadow-sm cursor-pointer"
                        onClick={() => {
                          if (fileType === "image") {
                            if (activeBrowse) {
                              setBrowseUrl(media.filePath);
                              setActiveBrowse(false);
                            } else if (activeBlockQuote) {
                              setBlockQuoteUrl(media.filePath);
                            } else {
                              setImageUrl(media.filePath);
                            }
                            setOpen(false);
                          }
                        }}
                      >


                        {fileType === "image" && (

                          <div>

                            <img
                              src={media.filePath}
                              alt={media.altText || `Uploaded-${index}`}
                              title={media.title || `Uploaded-${index}`} // Tooltip yahan set ho raha hai
                              className="w-full h-full object-cover"
                            />

                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 col-span-3 text-center">No {fileType}s found</p>
                  )}
                </div>


                {/* Pagination */}
                <div className="mt-5 flex justify-center">
                  <Pagination
                    current={imagepage}
                    pageSize={imgPerPage}
                    total={totalImages}
                    onChange={(page: number, size: number) => {
                      setImgPage(page)
                      setImgPerPage(size);
                    }}
                    showSizeChanger={false}
                  />
                </div>

              </div>
            </Drawer>

            {/* Photo Caption */}
            <Form.Item label="Photo Caption" name="photoCaption">
              <Input placeholder="Enter photo caption" />
            </Form.Item>
          </div>
        </div>
      </Form >
    </div >
  );
}





