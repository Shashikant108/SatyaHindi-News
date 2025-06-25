
import React, { useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin, Drawer, Form, Button, Row, Col, Dropdown, Menu, Modal, Tag, } from "antd";
import { SearchOutlined, LoadingOutlined, UploadOutlined, DeleteOutlined, PictureOutlined, EllipsisOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import { parseAsString, useQueryState } from "nuqs";

import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";
// import { debounce } from 'lodash';
import dayjs from "dayjs"; // ✅ Ensure you have `dayjs` installed for date formatting
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";
import ImageSelectorDrawer from "../../../components/ImageSelectorDrawer";
import { MdOutlinePublic } from "react-icons/md";
import { IoIosLink, IoMdImages } from "react-icons/io";


interface Article {
  ID: string;
  title: string;
  titleLng: string;
  synopsis: string;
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
  picture: string
  url: any
}

interface TwitterPostPayload {
  title: string;
  articleUrl?: string;
  tags?: string[];
  imageUrls?: string[];
}

interface TwitterPostResponse extends ApiResult<any> {
  success?: boolean;
}

export default function Index() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
  const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
  const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
  const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
    history: "push",
    defaultValue: "", // default empty string like category
  });
  const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);

  const [data, setData] = useState<Article[]>([]);

  // const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [editingArticle, setEditingArticles] = useState<any>();

  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [existingArticleDetails, setExistingArticleDetails] = useState<any>(null);

  const { checkPermission } = usePermissions();
  const [seoDrawerVisible, setSeoDrawerVisible] = useState(false);
  // const [form] = Form.useForm();
  const [startDate, setStartDate] = useQueryState(
    "startDate",
    parseAsString.withDefault("")
  );

  const [endDate, setEndDate] = useQueryState(
    "endDate",
    parseAsString.withDefault("")
  );
  const [query, setQuery] = useState("");
  const [form] = Form.useForm();
  const [postForm] = Form.useForm();
  const [ogimage, setOgImage] = useState<string>("");
  const [twitterimage, setTwitterImage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [ogid, setOgId] = useState<any>("");
  const [twitterid, setTwitterId] = useState<any>("");
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);                   // for upload new code    
  const [currentImageType, setCurrentImageType] = useState<'og' | 'twitter'>('og');


  // Handle image selection from ImageSelectorDrawer
  const handleImageSelect = (imageUrl: string) => {
    if (currentImageType === 'og') {
      setOgImage(imageUrl);
      form.setFieldsValue({ ogimage: imageUrl });
    } else {
      setTwitterImage(imageUrl);
      form.setFieldsValue({ twitterimage: imageUrl });
    }
  };

  // Open image selector for OG image
  const openOgImageSelector = () => {
    setCurrentImageType('og');
    setImageSelectorOpen(true);
  };

  // Open image selector for Twitter image
  const openTwitterImageSelector = () => {
    setCurrentImageType('twitter');
    setImageSelectorOpen(true);
  };




  useEffect(() => {
    if (seoDrawerVisible) {
      form.resetFields();
      pagesdetails();
      setTwitterImage('');
      setOgImage('');
      fetchGloble();
    }
  }, [seoDrawerVisible]);

  useEffect(() => {
    if (editingArticle && editingArticle.ID) {
      pagesdetails();
    }
  }, [editingArticle]);

  const fetchGloble = async () => {
    try {
      const response = await featuredFetch<ApiResult<any[]>>({
        input: `/global/details-list`,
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
        const payload = response.payload; // This is an array

        form.setFieldsValue({
          site: payload.find((item: any) => item.key_name === "og-sitename")?.key_value || "",
          type: payload.find((item: any) => item.key_name === "og-type")?.key_value || "",
          card: payload.find((item: any) => item.key_name === "twitter-card")?.key_value || "summary_large_image",
          Site: payload.find((item: any) => item.key_name === "twitter-site")?.key_value || "@SatyaHindi",
        });
      } else {
        message.error(response.message);
      }
    } catch (error: any) {
      // The error handling logic you had was trying to split error as a string,
      // but usually error is an object, so let's simplify
      message.error(error.message || "Error fetching data");
    }
  };

  const pagesdetails = async () => {
    const ogquery = createQueryString({
      ID: editingArticle.ID,
      type: 'news-article',
      typeSlug: 1
    });

    const twitterquery = createQueryString({
      ID: editingArticle.ID,
      type: 'news-article',
      typeSlug: 2
    });

    try {
      // Fetch OG Tags data
      const ogResponse = await featuredFetch<ApiResult<any>>({
        input: `social-meida/details-list?${ogquery}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      // Handle OG Tags data
      if (ogResponse?.status === 1) {
        const ogRecord = ogResponse.payload[0];
        setOgId(ogRecord.uniqueId);

        // Set OG Tags data
        form.setFieldsValue({
          ogtitle: ogRecord.title || "",
          ogdescription: ogRecord.description || "",
          width: ogRecord.width || "",
          height: ogRecord.height || "",
        });

        if (ogRecord.image) {
          setOgImage(ogRecord.image);
        }
      }

      // Fetch Twitter Tags data
      const twResponse = await featuredFetch<ApiResult<any>>({
        input: `social-meida/details-list?${twitterquery}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      // Handle Twitter Tags data
      if (twResponse?.status === 1) {
        const twitterRecord = twResponse.payload[0];
        setTwitterId(twitterRecord.uniqueId);

        form.setFieldsValue({
          title: twitterRecord.title || "",
          description: twitterRecord.description || "",
        });

        if (twitterRecord.image) {
          setTwitterImage(twitterRecord.image);
        }
      }
      // else {
      //   // Set default values if no Twitter data
      //   form.setFieldsValue({
      //     card: "summary_large_image",
      //     Site: "@SatyaHindi"
      //   });
      // }
    } catch (error) {
      // message.error(error instanceof Error ? error.message : String(error));
    }
  };

  const generateSlug = (text: string): string => {
    if (!text) return '';
    const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL;
    return portalUrl + '/' + text
      .toLowerCase()
      .replace(/[^\w\s/-]/g, '') // Allow `/` to stay, remove other special chars
      .replace(/\s+/g, '-')      // Replace spaces with hyphens
      .replace(/-+/g, '-')       // Replace multiple hyphens with single hyphen
      .replace(/\/+/g, '/')      // Ensure only one slash if multiple
      .trim();                   // Trim leading/trailing spaces
  };
  useEffect(() => {
    if (seoDrawerVisible && editingArticle) {
      // const pageNameToUse = editingArticle.title || "";
      const pageNameToUse = `${editingArticle.categoryName || ''}/${editingArticle.title || ''}`.trim();
      const generatedSlug = generateSlug(pageNameToUse);

      form.setFieldsValue({
        pageUrl: generatedSlug,
      });
    }
  }, [seoDrawerVisible, editingArticle]);

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("CMS_TOKEN");

      // Create payload for OG Tags
      const ogPayload = {
        title: values.ogtitle || "",
        description: values.ogdescription || "",
        image: ogimage || '',
        width: values.width ? Number(values.width) : 0,
        height: values.height ? Number(values.height) : 0,
        typeSlug: 1,
        type: 'news-article',
        objectId: editingArticle.ID
      };

      // Create payload for Twitter Card
      const twitterPayload = {
        title: values.title || "",
        description: values.description || "",
        image: twitterimage || '',
        typeSlug: 2,
        type: 'news-article',
        objectId: editingArticle.ID
      };

      // Determine API endpoints based on whether IDs exist
      const ogEndpoint = `/social-meida/manage${ogid ? `?ID=${ogid}` : ''}`;
      const twitterEndpoint = `/social-meida/manage${twitterid ? `?ID=${twitterid}` : ''}`;

      // Make both API calls in parallel
      const [ogResponse, twitterResponse] = await Promise.all([
        // OG Tags API call
        featuredFetch({
          input: ogEndpoint,
          init: {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              source: "web-admin",
            },
            body: JSON.stringify(ogPayload),
          },
        }),

        // Twitter Card API call
        featuredFetch({
          input: twitterEndpoint,
          init: {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              source: "web-admin",
            },
            body: JSON.stringify(twitterPayload),
          },
        })
      ]);

      // Check if both API calls were successful
      if (ogResponse.status === 1 && twitterResponse.status === 1) {
        message.success("Social media details saved successfully");
        fetchArticles();
        setSeoDrawerVisible(false);
        setTwitterImage('');
        setOgImage('');
        setOgId('');
        setTwitterId('');
      } else {
        // Handle partial success or failures
        if (ogResponse.status !== 1) {
          message.error(ogResponse.message || "Failed to save OG tags");
        }

        if (twitterResponse.status !== 1) {
          message.error(twitterResponse.message || "Failed to save Twitter card");
        }
      }
    } catch (error: any) {
      if (typeof error === 'string') {
        error
          ?.split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      }
      else {
        message.error(error.message || "An error occurred while saving");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setSearch(query);
    setPage(1)

  };
  const handleClear = () => {
    setQuery("");
    setSearch("");
  };

  const handleCloseSeoDrawer = () => {
    setSeoDrawerVisible(false);
    form.resetFields(); // Reset all form fields
    setExistingArticleDetails(null); // Reset existing article details
  };


  const handleDateChange = (dates: any) => {
    if (dates) {
      setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
      setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
    } else {
      setStartDate(null);
      setEndDate(null);
    }
    setPage(1); // 👈 Reset to first page on date filter change

  };

  useEffect(() => {
    if (search) {
      setQuery(search || ""); // ✅ Sync input field with URL when search changes
    }
    fetchArticles();
    fetchCategoryDropdown()
    fetchWriterDropdown()
    fetchStoryType()
  }, [page, pageSize, search, author, category, startDate, endDate, storyTypeFilter]);


  function extractTextFromHtml(html: any) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  }
  const fetchArticles = async () => {
    try {
      setLoading(true);
      setData([]);

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        // orderBy,
        author,
        status: "publish",
        categoryId: category,
        startDate,
        endDate,
        storyType: storyTypeFilter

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
          synopsis: extractTextFromHtml(Article.synopsis),
          storyType: Article.storyType,
          status: Article.status,
          publishedDate: Article.timestamps.publishedOn,
          draftedDate: Article.timestamps.lastModifiedOn,
          scheduleDate: Article.timestamps.publishedOn,
          picture: Article.postImg,
          url: Article.url
        }));
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message)
      }
    } catch (error: any) {
      message.error(error)
    } finally {
      setLoading(false);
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
        const StoryTypeData = response.payload.data.map((storyType: any) => {
          const parsed = JSON.parse(storyType.description);
          return {
            storyTypeID: Number(parsed.code), // ✅ send this in filter
            storyTypeName: storyType.name,
            storyTypeNameHindi: storyType.nameLng,
          };
        });

        setStoryType(StoryTypeData);
      }
    } catch (error: any) {
      // message.error(error);
    }
  };

  const fetchCategoryDropdown = async () => {
    try {
      setLoading(true);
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
          ID: String(category.ID),
          name: category.name,
          nameLng: category.nameLng ? category.nameLng : category.name
        }));


        setCategories(fetchedParentData)
      } else {
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWriterDropdown = async () => {
    try {
      setLoading(true);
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
          ID: String(writer.ID),
          name: writer.firstName + " " + writer.lastName,
          nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
        }));


        setWriters(fetchedwriterData)
      } else {
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleOpenSeoDrawer = async (article: Article) => {
    setEditingArticles(article);
    setSeoDrawerVisible(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${article.ID}/seo`,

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
        setExistingArticleDetails(seoData)


        form.setFieldsValue({
          url: seoData.slug || null, // ✅ Fixed: Uses shortenURL directly
          metaTitle: seoData.metaTitle || null,
          keywords: seoData.metaKeyword || null, // ✅ Convert array to string
          metaDescription: seoData.metaDesc || null,
          standout: seoData.metaStandout !== null ? seoData.metaStandout : undefined,
        });


      }
    } catch (error: any) {
      // error
      //   ?.split(",")
      //   .map((e: string) => e.trim())
      //   .forEach((err: string) => message.error(err));
      // console.error('Error:', error); 
    }
  };
  useEffect(() => {
    if (seoDrawerVisible && existingArticleDetails?.tags?.length) {
      // Map API tags to { label, value } format for Select
      const prefilledTags = existingArticleDetails.tags.map((tag: string) => ({
        label: tag,
        value: tag, // ✅ Keep value same as label for Select component
      }));

      // ✅ Set prefilled tags in the form when drawer opens
      form.setFieldsValue({ tags: prefilledTags });


    }
  }, [seoDrawerVisible, existingArticleDetails])





  // publish on  X
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [publishModal, setPublishModal] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedArticleForPublish, setSelectedArticleForPublish] = useState<Article | any>(null);
  const portalUrl = import.meta.env.VITE_BASE_PORTAL_URL;
  const [imageSelectorDrawerOpen, setImageSelectorDrawerOpen] = useState(false);                   // for upload new code    
  const [inputValue, setInputValue] = useState("");
  const [tags, setTags] = useState<any>([]);

  const handleKeyDown = (e: any) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (newTag !== "") {
        setTags([...tags, newTag]); // ✅ Duplicates allowed
        setInputValue("");
      }
    }
  };

  const handleRemove = (index: any) => {
    const newTags = [...tags];
    newTags.splice(index, 1);
    setTags(newTags);
  };
  const [postText, setPostText] = useState("");

  // Add this function to handle opening the modal
  const handleOpenPublishModal = (article: Article) => {
    setSelectedArticleForPublish(article);
    setPublishModalVisible(true);
    const initialText = `${article.titleLng || ''}\n${article.synopsis || ''}`.trim();
    setPostText(initialText);

    // Also set the form value to keep it in sync
    postForm.setFieldsValue({
      title: initialText
    });
    if (article.picture) {
      setSelectedImages([article.picture]);
    } else {
      setSelectedImages([]);
    }
  };
  // Add this function to handle publishing (you'll need to implement the actual API call)
  const handlePublishToX = async () => {
    if (!selectedArticleForPublish) return;
    try {
      setLoading(true);
      const payload = {
        title: postText || "", // Use the controlled state
        articleUrl: `${portalUrl}${selectedArticleForPublish.url || ''}`,
        tags: tags || [], // Hashtags
        imageUrls: selectedImages, // Array of image URLs
      };

      const response = await featuredFetch<ApiResult<any>>({
        input: `post-to-twitter`,
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            source: "web-admin",
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.success === true) {
        message.success("Article successfully posted to X");
        setPublishModalVisible(false);
        setPublishModal(false)
        setSelectedImages([]);
      } else {
        message.error(response?.message || "Failed to post to X");
      }
    } catch (error: any) {
      message.error(error || "Error posting to X");
    } finally {
      setLoading(false);
    }
  };


  // Static Twitter Post

  const handleOpenPublishDirect = () => {
    setPublishModal(true);

  };
  const handlePublishDirect = async () => {
    try {
      setLoading(true);

      if (!postText?.trim()) {
        message.error("Please enter text to post");
        return;
      }

      const payload: TwitterPostPayload = {
        title: postText.trim(),
        tags: tags || [],
        imageUrls: selectedImages || []
      };

      const response = await featuredFetch<TwitterPostResponse>({
        input: `post-to-twitter`,
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            source: "web-admin",
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1 || response?.success) {
        message.success("Direct post sent to X successfully");
        handleCloseDirectModal();
        fetchArticles();
        setSelectedImages([]);
        setTags([]);
        form.setFieldsValue({
          title: "",
        });
        setInputValue("");
        setPostText("");

      } else {
        message.error(response?.message || "Failed to post to X");
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
    finally {
      setLoading(false);
    }
  };

  const handleCloseDirectModal = () => {
    postForm.resetFields();
    setPublishModal(false);
    setSelectedImages([]);
    setTags([]);
    setInputValue("");
    setPostText("");
  };

  const columns: ColumnsType<Article> = [
    {
      title: "S. No",
      dataIndex: "ID", key: "ID", width: "7%",
      render: (_: any, __: Article, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },


    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "60%",
      render: (_, record) => {
        // ✅ Sirf available values ko filter karke join karein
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
          <div className="flex items-center gap-3">
            <img
              src={record.picture}
              alt="News image"
              className="w-40  rounded-md object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
              }}
            />
            <div>
              <div className="font-semibold text-gray-600">{record.titleLng}</div>
              <div className="text-gray-600">{record.title}</div>
              {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

              {details && <div className="text-gray-900 mt-2">{details}</div>}
            </div>
          </div>
        );
      },
    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: "20%",
      render: (_, record) => {
        // ✅ Status ke basis par color aur date ka selection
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
          <span className={`p-2  text-xs text-center   border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
            {record.status}
            {displayDate && <span className="  text-gray-600 ">{displayDate}</span>}
          </span>
        );
      },
    },


    {
      title: "Action",
      key: "action",
      width: 80,
      render: (_, record) => {
        const menu = (

          <>

            <Menu>

              <Menu.Item key="edit" icon={<SiNginxproxymanager />} onClick={() => handleOpenSeoDrawer(record)}>
                Social Tags
              </Menu.Item>
              <Menu.Item
                key="publishOn"
                icon={<MdOutlinePublic />}
                onClick={() => handleOpenPublishModal(record)}
              >
                Post On X
              </Menu.Item>

            </Menu>


          </>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
            <Button type="text" className="bg-gray-200 " icon={<EllipsisOutlined rotate={90} />} />
          </Dropdown>
        );
      },
    },
  ];



  return (
    <>
      {checkPermission("news-and-articles-social-media", "aView") ? (

        <div className="bg-gray-100 ">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>

          <div className="bg-white p-5 rounded-md shadow-md">
            {/* Search and Add Button */}
            <div className="flex mb-4 justify-between">

              <Input
                placeholder="Search here"
                className="w-full lg:w-[36.7%] rounded-md"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onPressEnter={handleSearch}
                onClear={handleClear}
                allowClear
              />

              <button className="btn" onClick={() => handleOpenPublishDirect()}>Static Post</button>
            </div>


            {/* Filters */}
            <div className="flex justify-between items-center  mb-4">
              <Space>

                <Select
                  placeholder="Choose Category"
                  allowClear
                  className="w-44"
                  value={category || undefined} // set selected value

                  onChange={(newCategory) => {
                    setCategory(newCategory || "", { shallow: true });
                    setPage(1); // 👈 Reset to page 1

                  }}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {categories.map((category) => (
                    <Select.Option key={category.ID} value={category.ID}>
                      {category.name}
                    </Select.Option>
                  ))}
                </Select>

                <Select
                  placeholder="Choose Author"
                  allowClear
                  className="w-44"
                  value={writers.find((w: any) => w.ID === author)?.ID || undefined} // 👈 match author ID from URL

                  onChange={(newAuthor: any) => {
                    setAuthor(newAuthor || "", { shallow: true });
                    setPage(1); // 👈 Reset to page 1

                  }}

                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {writers.map((writer) => (
                    <Select.Option key={writer.ID} value={writer.ID}>
                      {writer.name}
                      {/* {writer.nameLng} */}
                    </Select.Option>
                  ))}
                </Select>


                <Select
                  placeholder="Choose Story Type"
                  allowClear
                  className="w-44"
                  showSearch
                  value={storyTypeFilter === "" ? undefined : storyTypeFilter}
                  onChange={(newStoryType) => {
                    setStoryTypeFilter(newStoryType ?? "");
                    setPage(1);
                  }}
                  filterOption={(input, option: any) => {
                    const children = option.children;
                    const text = React.Children.toArray(children)
                      .map(child => {
                        if (typeof child === "string" || typeof child === "number") return child.toString();
                        if (React.isValidElement(child) && child.props.children) return child.props.children.toString();
                        return "";
                      })
                      .join(" ")
                      .toLowerCase();

                    return text.includes(input.toLowerCase());
                  }}
                >
                  {storyType?.map((strtype) => (
                    <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID}>
                      {/* <span className="text-sm">{strtype.storyTypeNameHindi}</span> */}
                      <span className="">{strtype.storyTypeName}</span>
                    </Select.Option>
                  ))}
                </Select>



              </Space>

              <Space className="ml-2">
                <DatePicker.RangePicker
                  format="DD-MM-YYYY"
                  onChange={handleDateChange}
                  value={
                    startDate && endDate
                      ? [dayjs(startDate, "DD-MM-YYYY"), dayjs(endDate, "DD-MM-YYYY")]
                      : null
                  }
                  allowClear
                />
              </Space>
            </div>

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


          <Drawer
            placement="right"
            width="50%"
            onClose={handleCloseSeoDrawer}
            open={seoDrawerVisible}
            maskClosable={false}
          >
            <div className="mx-auto">
              <div className="text-red-600 mb-2 font-semibold">Manage OG Tags</div>
              <Form form={form} layout="vertical" onFinish={onFinish}>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item label="Page URL" name="pageUrl">
                      <Input placeholder="Page URL" disabled />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="Site Name" name="site">
                      <Input placeholder="Site Name" disabled />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Type" name="type">
                      <Input placeholder="Type" disabled />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Title"
                      name="ogtitle"
                      rules={[{ required: true, message: 'Please enter the title' }]}
                    >
                      <Input placeholder="Enter Title" />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item
                      label="Description"
                      name="ogdescription"
                      rules={[{ required: true, message: 'Please enter the description' }]}
                    >
                      <Input placeholder="Enter Description" />
                    </Form.Item>
                  </Col>
                </Row>

                <div className="grid grid-cols-2 gap-4">
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
                    <div
                      style={{
                        height: "101px",
                        width: "106px",
                        border: "1px dashed #d9d9d9",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#fafafa",
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      {ogimage ? (
                        <>
                          <img
                            src={ogimage}
                            alt="uploaded"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                          <Button
                            shape="circle"
                            icon={<DeleteOutlined />}
                            size="small"
                            // onClick={() => setOgImage("")}
                            onClick={() => {              // for upload new code
                              setOgImage("");
                              form.setFieldsValue({ ogimage: "" });
                            }}
                            style={{
                              position: "absolute",
                              top: "5px",
                              right: "5px",
                              backgroundColor: "rgba(0, 0, 0, 0.5)",
                              color: "white",
                              border: "none",
                            }}
                          />
                        </>
                      ) : (
                        <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
                      )}
                    </div>

                    <div>
                      <Button             // for upload new code
                        icon={<UploadOutlined />}
                        onClick={openOgImageSelector}
                        style={{
                          backgroundColor: "#F3EDFF",
                          borderColor: "#722ed1",
                          fontWeight: "bold",
                          color: "blueviolet",
                        }}
                      >
                        Upload File
                      </Button>
                      <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
                    </div>
                  </div>

                  {/* Two inputs side-by-side */}
                  <div className="grid grid-cols-2 gap-2 ">
                    <Form.Item label="Image Width (px)" name="width">
                      <Input placeholder="Enter Width" />
                    </Form.Item>

                    <Form.Item label="Image Height (px)" name="height">
                      <Input placeholder="Enter Height" />
                    </Form.Item>
                  </div>
                </div>

                {/* Manage Twitter Card */}
                <div className="h-[1.6px] bg-red-700"></div>

                <div className="text-red-600 mb-2 font-semibold mt-4">
                  Manage X Card
                </div>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Card"
                      name="card"
                      initialValue="summary_large_image"
                    >
                      <Input placeholder="Card" disabled />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item
                      label="Site"
                      name="Site"
                      initialValue="@SatyaHindi"
                    >
                      <Input placeholder="Site" disabled />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Title"
                      name="title"
                      rules={[{ required: true, message: 'Please enter the title' }]}
                    >
                      <Input placeholder="Enter Title" />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item
                      label="Description"
                      name="description"
                      rules={[{ required: true, message: 'Please enter the description' }]}
                    >
                      <Input placeholder="Enter Description" />
                    </Form.Item>
                  </Col>
                </Row>

                <div className="grid grid-cols-2 gap-4">
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }} className="mb-6">
                    <div
                      style={{
                        height: "101px",
                        width: "106px",
                        border: "1px dashed #d9d9d9",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#fafafa",
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      {twitterimage ? (
                        <>
                          <img
                            src={twitterimage}
                            alt="uploaded"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                          <Button
                            shape="circle"
                            icon={<DeleteOutlined />}
                            size="small"
                            // onClick={() => setTwitterImage("")}
                            onClick={() => {                   // for upload new code
                              setTwitterImage("");
                              form.setFieldsValue({ twitterimage: "" });
                            }}
                            style={{
                              position: "absolute",
                              top: "5px",
                              right: "5px",
                              backgroundColor: "rgba(0, 0, 0, 0.5)",
                              color: "white",
                              border: "none",
                            }}
                          />
                        </>
                      ) : (
                        <PictureOutlined style={{ fontSize: "32px", color: "#8c8c8c" }} />
                      )}
                    </div>

                    <div>
                      <Button                                  // for upload new code
                        icon={<UploadOutlined />}
                        onClick={openTwitterImageSelector}
                        style={{
                          backgroundColor: "#F3EDFF",
                          borderColor: "#722ed1",
                          fontWeight: "bold",
                          color: "blueviolet",
                        }}
                      >
                        Upload File
                      </Button>
                      <p style={{ marginTop: "8px", color: "black" }}>JPG, GIF, or PNG. Max size of 800K</p>
                    </div>
                  </div>
                </div>

                <Form.Item className="flex justify-start">
                  <button type="submit" className="btn mt-0">
                    Save
                  </button>
                </Form.Item>
              </Form>
              <ImageSelectorDrawer       //  for upload new code
                open={imageSelectorOpen}
                onClose={() => setImageSelectorOpen(false)}
                onImageSelect={handleImageSelect}
                imageType="profile"
              />
            </div>
          </Drawer>

          <Modal
            title={<div className="border-b pb-4 text-lg font-semibold">Post to X</div>}
            visible={publishModalVisible}
            onCancel={() => {
              postForm.resetFields();
              setPublishModalVisible(false);
              setSelectedArticleForPublish(null);
              setSelectedImages([]);
              setTags([]);
              setInputValue("");
              setPostText("");

            }}

            confirmLoading={loading}
            footer={null}
            width="50%"
            centered // This is the key prop to center the modal
            styles={{
              body: {
                maxHeight: "calc(100vh - 150px)",
                overflowY: "auto",
                padding: "15px 24px"
              }
            }}
            destroyOnClose
            maskClosable={false}
          >
            <Form
              form={postForm}
              layout="vertical"

            >
              <div className="relative w-full ">
                <IoIosLink size={20} className='absolute inset-y-0 left-2 top-2 p-1  flex items-center  bg-gray-100 rounded-full text-black text-md' />
                <input
                  type="text"
                  value={`${portalUrl}${selectedArticleForPublish?.url || ''}`}
                  readOnly
                  className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-gray-300 bg-gray-300 text-gray-800 font-semibold shadow-inner focus:outline-none"
                />
              </div>

              <div className="my-4">
                <div className="flex items-center justify-center mb-2">
                  <button
                    className="btn"
                    onClick={() => setImageSelectorDrawerOpen(true)}
                  >
                    <IoMdImages />
                    Add Post Images
                  </button>
                </div>

                {selectedImages.length > 0 && (
                  <div className="mb-4 bg-gray-50 p-3 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">
                        Selected Images ({selectedImages.length})
                      </h4>
                      <button
                        onClick={() => setSelectedImages([])}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedImages.map((imgUrl) => (
                        <div key={imgUrl} className="relative">
                          <img
                            src={imgUrl}
                            alt="Selected preview"
                            className="h-16 w-16 object-cover rounded border"
                          />
                          <button
                            onClick={() =>
                              setSelectedImages(selectedImages.filter(url => url !== imgUrl))
                            }
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <ImageSelectorDrawer
                  open={imageSelectorDrawerOpen}
                  onClose={() => setImageSelectorDrawerOpen(false)}
                  onImageSelect={(urls) => {
                    if (Array.isArray(urls)) {
                      setSelectedImages(urls);
                    } else {
                      setSelectedImages([urls]);
                    }
                    setImageSelectorDrawerOpen(false);
                  }}
                  multiple={true}
                  selectedImages={selectedImages}
                  setSelectedImages={setSelectedImages}
                />
              </div>

              <Form.Item
                label="Text to be posted on X"
                name="title"
              >
                <Input.TextArea
                  rows={4}
                  value={postText} // Controlled value
                  onChange={(e) => {
                    setPostText(e.target.value); // Update state on change
                    postForm.setFieldsValue({ title: e.target.value }); // Sync with form
                  }}
                  placeholder="Enter text for X post"
                />
              </Form.Item>

              <Form.Item label="# Tag" name="tags">
                <>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {tags.map((tag: any, index: number) => (
                      <Tag key={index} color="green" closable onClose={() => handleRemove(index)}>
                        {tag}
                      </Tag>
                    ))}
                  </div>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type and press Comma"
                  />
                </>
              </Form.Item>


              <button
                className="btn"
                onClick={() => handlePublishToX()}
              >
                Post
              </button>

            </Form>
          </Modal>

          {/* Static Post Modal */}

          <Modal
            title={<div className="border-b pb-4 text-lg font-semibold">Post to X</div>}
            visible={publishModal}
            onCancel={handleCloseDirectModal}
            confirmLoading={loading}
            footer={null}
            width="50%"
            centered // This is the key prop to center the modal
            styles={{
              body: {
                maxHeight: "calc(100vh - 150px)",
                overflowY: "auto",
                padding: "15px 24px"
              }
            }}
            destroyOnClose
            maskClosable={false}
          >
            <Form
              form={postForm}
              layout="vertical"

            >


              <div className="my-4">
                <div className="flex items-center justify-center mb-2">
                  <button
                    className="btn"
                    onClick={() => setImageSelectorDrawerOpen(true)}
                  >
                    <IoMdImages />
                    Add Post Images
                  </button>
                </div>

                {selectedImages.length > 0 && (
                  <div className="mb-4 bg-gray-50 p-3 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">
                        Selected Images ({selectedImages.length})
                      </h4>
                      <button
                        onClick={() => setSelectedImages([])}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedImages.map((imgUrl) => (
                        <div key={imgUrl} className="relative">
                          <img
                            src={imgUrl}
                            alt="Selected preview"
                            className="h-16 w-16 object-cover rounded border"
                          />
                          <button
                            onClick={() =>
                              setSelectedImages(selectedImages.filter(url => url !== imgUrl))
                            }
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <ImageSelectorDrawer
                  open={imageSelectorDrawerOpen}
                  onClose={() => setImageSelectorDrawerOpen(false)}
                  onImageSelect={(urls) => {
                    if (Array.isArray(urls)) {
                      setSelectedImages(urls);
                    } else {
                      setSelectedImages([urls]);
                    }
                    setImageSelectorDrawerOpen(false);
                  }}
                  multiple={true}
                  selectedImages={selectedImages}
                  setSelectedImages={setSelectedImages}
                />
              </div>

              <Form.Item
                label="Text to be posted on X"
                name="title"
              >
                <Input.TextArea
                  rows={4}
                  value={postText} // Controlled value
                  onChange={(e) => {
                    setPostText(e.target.value); // Update state on change
                    postForm.setFieldsValue({ title: e.target.value }); // Sync with form
                  }}
                  placeholder="Enter text for X post"
                />
              </Form.Item>

              <Form.Item label="# Tag" name="tags">
                <>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {tags.map((tag: any, index: number) => (
                      <Tag key={index} color="green" closable onClose={() => handleRemove(index)}>
                        {tag}
                      </Tag>
                    ))}
                  </div>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type and press Comma"
                  />
                </>
              </Form.Item>


              <button
                className="btn"
                onClick={() => handlePublishDirect()}
              >
                Post
              </button>

            </Form>
          </Modal>

        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
}
