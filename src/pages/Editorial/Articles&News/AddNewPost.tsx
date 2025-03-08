
import { Form, Input, Select, Checkbox, Dropdown, Menu, message, Drawer, Spin, Table, Tooltip, Pagination, } from 'antd';
import { LoadingOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { IoIosArrowDown, IoIosClose } from 'react-icons/io';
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
import { debounce } from 'lodash';



// interface AddArticles {
//     titleHindi: string;
//     shortTitle: string;
//     titleEnglish: string;
//     description: string;
//     synopsis: string;
//     writers: string;
//     storyType: string;
//     primaryCategory: string;
//     secondaryCategory: string;
//     translator: string;
//     translatorAmount: Number;

// }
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

export default function AddNewPost() {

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
    const [preview, setPreview] = useState<string | null>(null);
    // console.log("image", imageUrl)
    const [videoUrl, setVideoUrl] = useState("");


    const [form] = Form.useForm();
    const [menuItems, setMenuItems] = useState<any | null>(null);
    const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
    const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; primaryCategoryNameHindi: string; }[]>([]);
    const [reporter, setReporter] = useState<{ reporterID: number; reporterName: string; reporterNameHindi: string; }[]>([]);
    const [tranlator, setTranlator] = useState<{ tranlatorID: number; tranlatorName: string; tranlatorNameHindi: string; }[]>([]);
    const [secondaryCategory, setSecondaryCategory] = useState([]);
    const [selectedSecondaryCategories, setSelectedSecondaryCategories] = useState<number[]>([]);


    const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);
    const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

    const [selectedFields, setSelectedFields] = useState<any[]>([]); // Multiple fields
    const [openSubmenus, setOpenSubmenus] = useState<Record<string, string | null>>({});

    const [open, setOpen] = useState(false);

    const [facebookUrl, setFacebookUrl] = useState("");
    const [twitterUrl, setTwitterUrl] = useState("");
    const [instagramUrl, setInstagramUrl] = useState("");


    const [audioUrl, setAudioUrl] = useState("");

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [data, setData] = useState<Article[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
    const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

    const [writers, setWriters] = useState([]); // API fetched options
    const [selectedWriters, setSelectedWriters] = useState([]); // User selected values
    const [searchText, setSearchText] = useState(""); // Track input text
    const [imageList, setImageList] = useState<string[]>([]);
    const [totalImages, setTotalImages] = useState(0); // Total 
    const [imgPerPage, setImgPerPage] = useState(11);
    const [currentPage, setCurrentPage] = useState(1);
    const recPerPage = 16; // Fixed images per page
    const [error, setError] = useState<string>("");

    const handleRowSelection = (id: string) => {
        setSelectedRowIds((prev) =>
            prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
        );
    };

    const [query, setQuery] = useState("");
    const handleSearch = () => {
        setSearch(query);
    };
    const handleClear = () => {
        setQuery("");
        setSearch("");
    };


    const handleSecondaryCategoryChange = (checkedValues: any) => {
        setSelectedSecondaryCategories(checkedValues); // ✅ Selected values ko state mein store karein
        form.setFieldsValue({ secondaryCategory: checkedValues }); // ✅ Form field update karein
    };


    // Function to detect if the URL is a SoundCloud link
    const isSoundCloud = (url: string) => url.includes("soundcloud.com");





    const addField = (key: string, label: string) => {
        const newField = { id: uuidv4(), key, label, menu: [...menuItems] };
        setSelectedFields((prevFields) => [...prevFields, newField]);

        // Har naye field ke liye submenu state initialize karo
        setOpenSubmenus((prev) => ({ ...prev, [newField.id]: null }));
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

    // ✅ Specific field ke submenu open/close karne ka function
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

    const handleMenuClick = async ({ key }: { key: string }) => {
        if (key === "exit") {
            console.log("Exiting without saving...");
            return; // No validation or API call
        }

        try {
            // Validate form fields
            await form.validateFields();

            // Call handleSave API
            await handleSave();

            if (key === "save_exit") {
                console.log("Saving & Exiting...");
                // Add navigation logic if needed
            }
        } catch (error) {
            console.log("Validation failed:", error);
        }
    };

    const addHandler = (
        <Menu onClick={handleMenuClick}>
            <Menu.Item key="save">Save</Menu.Item>
            <Menu.Item key="save_exit">Save & Exit</Menu.Item>
            <Menu.Item key="exit">Exit</Menu.Item>
        </Menu>
    );

    const isYouTube = (url: string) =>
        url.includes("youtube.com") || url.includes("youtu.be");
    const isVimeo = (url: string) => url.includes("vimeo.com");

    // Function to convert YouTube & Vimeo URLs to embeddable formats
    const getEmbedUrl = (url: string) => {
        if (isYouTube(url)) {
            const videoId = url.split("v=")[1]?.split("&")[0] || url.split("/").pop();
            return `https://www.youtube.com/embed/${videoId}`;
        }
        if (isVimeo(url)) {
            const videoId = url.split("/").pop();
            return `https://player.vimeo.com/video/${videoId}`;
        }
        return url; // Return original URL for direct .mp4/.webm links
    };

    useEffect(() => {
        form.setFieldsValue({ imageUrl }); // Update form field when `imageUrl` changes
    }, [imageUrl]);


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        if (!selectedFile) return;

        const img = new Image();
        img.src = URL.createObjectURL(selectedFile);

        img.onload = async () => {
            if (img.width < 300 || img.height < 300) {
                setError("Image dimensions must be at least 300x300px.");
                message.error("Image dimensions must be at least 300x300px.");
                setPreview(null);
                return;
            }

            // ✅ Valid image: Clear error message
            setError("");
            message.destroy(); // Remove previous error messages
            setPreview(img.src);

            try {
                await uploadImage(selectedFile);
                e.target.value = "";
            } catch (error: any) {
                message.error(error.message || "Image upload failed.");
            }
        };
    };


    const handleRemove = () => {
        setPreview(null);
        setImageUrl(null)
        setError("")
        form.setFieldValue("leadImage", null);
    };
    const uploadImage = async (file: File) => {
        try {
            const token = localStorage.getItem("CMS_TOKEN");
            const formData = new FormData();
            formData.append("imageFile", file);

            const response = await featuredFetch<ApiResult<any>>({
                input: `media/upload`, // API URL
                init: {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,  // ✅ Content-Type header HATA diya
                        source: "web-admin",
                    },
                    body: formData,  // ✅ FormData pass kiya
                },
            });

            if (response && response.status === 1) {
                setImageUrl(response.payload.imageURL);
                form.setFieldValue("leadImage", response.payload.imageURL)

            } else {
                message.error(response?.message || "File upload failed.");
            }
        } catch (error: any) {
            message.error(error);
        }
    };




    const fetchImages = async (page = 1) => {
        try {
            setLoading(true);

            const query = createQueryString({
                page,
                recPerPage: imgPerPage,
                q: search,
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

            console.log(response.payload.data, "Fetched Media");

            if (response?.status === 1 && response?.payload?.data) {
                setImageList(response.payload.data); // ✅ Store full media object (not just title)
                setTotalImages(response.payload.paginationInfo?.total || 0);
            } else {
                message.error(response?.message || "Failed to load images");
            }
        } catch (err) {
            message.error("Failed to load images");
        } finally {
            setLoading(false);
        }
    };

    // Define dynamic spans based on index
    const getGridStyles = (index: number) => {
        const patterns = [
            "col-span-2 row-span-2", // Large
            "col-span-1 row-span-1", // Small
            "col-span-1 row-span-1", // Medium Tall
            "col-span-3 row-span-2", // Medium Wide
        ];
        return patterns[index % patterns.length];
    };



    useEffect(() => {
        if (open) {
            fetchImages(currentPage); // Fetch images when Drawer opens
        }
    }, [open, currentPage]);

    const handleSave = async () => {
        try {

            // Validate form fields
            const values = await form.validateFields();

            console.log("values form ka", values)
            // Get authentication token from local storage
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
                .map(key => Number(values[key]));

            // Convert reporter IDs to an array
            let reporterIds = Object.keys(values)
                .filter(key => key.startsWith("reporter-"))
                .map(key => Number(values[key]));



            let newsBody = [];

            if (values.paragraph) {
                newsBody.push({
                    key: "paragraph",
                    val: values.paragraph,
                    html: values.paragraph
                });
            }

            // if (values.leadImage) {
            //     newsBody.push({
            //         key: "image",
            //         val: values.leadImage,
            //         html: values.leadImage,
            //         caption: values.photoCaption || ""
            //     });
            // }

            if (values.video) {
                let videoHtml = values.video
                    ? `
                    <iframe width='200' height='113' src="${values.video}" frameborder='0' allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' referrerpolicy='strict-origin-when-cross-origin' allowfullscreen title='Trump Gaza Plan। Israel Hamas Ceasefire। Latest Hindi News । Satya Hindi Bulletin'></iframe>`
                    : null;

                newsBody.push({
                    key: "video",
                    val: values.video,
                    html: videoHtml
                });
            }
            if (values.audio) {
                let audioHtml = values.audio
                    ? `<iframe width='100%' height='400' scrolling='no' frameborder='no' src='${values.audio}'></iframe>`
                    : null;

                newsBody.push({
                    key: "audio",
                    val: values.audio,
                    html: audioHtml
                });
            }

            if (values.facebook) {
                let facebookHtml = values.facebook
                    ? `<div class='fb-post' data-href='${values.facebook}'></div>`
                    : null;

                newsBody.push({
                    key: "facebook",
                    val: values.facebook,
                    html: facebookHtml
                });
            }
            if (values.twitter) {
                let twitterHtml = values.twitter
                    ? `<p class='fb-post' data-href='${values.twitter}'></p>`
                    : null;

                newsBody.push({
                    key: "twitter",
                    val: values.twitter,
                    html: twitterHtml
                });
            }

            if (values.instagram) {
                let instagramHtml = values.instagram
                    ? `<a href='${values.instagram}'>Instagram</a>`
                    : null;

                newsBody.push({
                    key: "instagram",
                    val: values.instagram,
                    html: instagramHtml

                });
            }
            if (values.blockquote) {

                newsBody.push({
                    key: "blockquote",
                    val: values.blockquote,
                    html: values.blockquote,
                    // image:
                    // source:{
                    //     title:
                    //     subTitle:
                    // }

                });
            }
            if (values.highlight) {
                newsBody.push({
                    key: "highlight",
                    val: values.highlight,
                    html: values.highlight,


                });
            }
            if (values.latestNews) {
                newsBody.push({
                    key: "latest-news",
                    val: values.latestNews,
                    html: values.latestNews,


                });
            }
            if (values.categoryNews) {
                newsBody.push({
                    key: "category-news",
                    val: values.categoryNews,
                    html: values.categoryNews,

                });
            }
            if (values.mostReadNews) {
                newsBody.push({
                    key: "most-read-news",
                    val: values.mostReadNews,
                    html: values.mostReadNews,
                });
            }

            // Prepare the request data based on the form values
            let requestData: any = {
                titleLng: values.titleHindi,
                shortTitle: values.shortTitle,
                title: values.titleEnglish,
                description: values.description,
                synopsis: values.synopsis,
                miscellaneous: {
                    pCategoryId: values.primaryCategory, // Set Primary Category
                    sCategoryIds: selectedSecondaryCategories || [], // Set Secondary Categories (Array)
                    storyType: values.storyType
                },
                media: {
                    heroMedia: {
                        heroMediaSrc: values.leadImage,
                        heroMediaCaption: values.photoCaption
                    },
                },
                people: {
                    editorIds: editorIds,
                    reporterIds: reporterIds,

                    translatorId: values.translator
                },
                financials: {
                    ramounts: contributionAmounts,

                    otherAmount: values.translatorAmount
                },
            }

            if (newsBody.length > 0) {
                requestData.newsBody = newsBody; // ✅ Only add if it's not empty
            }
            console.log("📤Articles Sending Data:", requestData);

            const response = await featuredFetch<ApiResult<any>>({
                input: "article/new",
                init: {
                    method: "POST",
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
                form.resetFields();

            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error);
        }
    };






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
            message.error(error)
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
                    label: category.name,  // Required for Checkbox.Group
                    value: category.ID,
                }));

                console.log(secondaryData, "jhgyfxcghbjkhn d")

                setPrimaryCategory(categoryData)
                setSecondaryCategory(secondaryData)
            }
        } catch (error: any) {
            message.error(error);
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
            console.log(error, "stateIdError")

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

                console.log(StoryTypeData)
                setStoryType(StoryTypeData)
            }
        } catch (error: any) {
            message.error(error);
        }
    };



    // Function to fetch writers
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
                    label: `${writer.firstName} ${writer.lastName}`, // Full name display
                    value: writer.ID.toString(), // Ensure value is always a string
                }));
                setWriters(writerOptions);
            }
        } catch (error: any) {
            message.error(error);
        }
        setLoading(false);
    };
    // Debounce function to optimize API calls
    const debouncedFetchWriters = useCallback(debounce(fetchWriters, 500), []);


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
            message.error(error);
        }
    };

    useEffect(() => {
        fetchBlockOption()
        fetchStoryType()
        fetchCategoryList()
        fetchReporterAndTranslator()
        fetchArticles()
    }, [])

    useEffect(() => {
        form.setFieldsValue({ imageUrl }); // Update form field when imageUrl changes
    }, [imageUrl]);
    useEffect(() => {
        fetchArticles();

    }, [page, pageSize, search]);




    const columns: ColumnsType<Article> = [
        {
            title: "#",
            dataIndex: "ID",
            key: "ID",
            width: "7%",
            render: (_: any, record: Article) => (
                <Checkbox
                    checked={selectedRowIds.includes(record.ID)}
                    onChange={() => handleRowSelection(record.ID)}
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
            <div className="mb-10 font-semibold text-gray-600">Add New Post</div>

            <Form
                form={form}
                layout="vertical"
            >
                <div className="flex justify-between gap-4">




                    <div className="w-3/4">
                        {/* Title in Hindi */}
                        <Form.Item
                            label="Title (In Hindi)"
                            name="titleHindi"
                            rules={[{ required: true, message: 'Please enter title in Hindi' }]}
                            className='mb-12'
                        >
                            <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter title in Hindi..." />
                        </Form.Item>

                        <Form.Item
                            label="Short Title (In Hindi)"
                            name="shortTitle"
                            rules={[{ required: true, message: 'Please enter short title in Hindi' }]}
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
                        <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please enter description' }]}
                        >
                            <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter description" />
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
                                notFoundContent={searchText.length < 3 ? null : undefined}
                            />
                        </Form.Item>


                        {/* Lead Video URL */}
                        {/* <Form.Item label="Lead Video URL" name="videoUrl">
                            <Input placeholder="Enter video URL (YouTube, Vimeo, etc.)" />
                        </Form.Item> */}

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
                                                {/* Parent Icon with Tooltip */}
                                                <button
                                                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
                                                    onClick={() => {
                                                        if (!item.items) {
                                                            addField(item.key, item.label);
                                                        }
                                                    }}
                                                    onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Disable Enter

                                                >
                                                    {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
                                                </button>

                                                {/* Divider except for last item */}
                                                {index !== menuItems.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

                                                {/* Tooltip */}
                                                <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    {item.label}
                                                </div>

                                                {/* Vertical Submenu */}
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
                                    <div key={field.id} className="relative w-full flex flex-col bg-white rounded-lg mb-2 mt-12   ">
                                        {/* Field Header */}

                                        <div className='relative w-full'>

                                            <div className='flex justify-between items-center '>
                                                <h2 className="text-md text-gray-700 mb-2 font-semibold">{field.label}</h2>



                                            </div>
                                            {field.key === "paragraph" &&
                                                <Form.Item name="paragraph"  >

                                                    <ReactQuill className=" mb-3" theme="snow" placeholder="Enter paragraph" />

                                                </Form.Item>


                                            }

                                            {field.key === "image" && (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        {/* Image URL Input */}
                                                        <Form.Item name="imageUrl" className="w-full">
                                                            <Input
                                                                placeholder="Image URL"
                                                                disabled
                                                                onChange={(e) => setImageUrl(e.target.value)}
                                                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                            />
                                                        </Form.Item>

                                                        {/* Browse Button */}
                                                        <button
                                                            className="border px-2 py-1 mb-6 hover:border-red-500 hover:text-red-700 rounded"
                                                            onClick={() => setOpen(true)}
                                                        >
                                                            Browser
                                                        </button>
                                                    </div>

                                                    {/* Caption Input */}
                                                    <Form.Item name="caption">
                                                        <Input
                                                            placeholder="Caption of image"
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                        />
                                                    </Form.Item>

                                                    {/* Image Preview */}
                                                    {preview && (
                                                        <div className="mt-4">
                                                            <img
                                                                src={preview}
                                                                alt="Selected Preview"
                                                                className="w-full rounded-lg shadow-lg h-96"
                                                            />
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                            {field.key === "video" &&

                                                <>
                                                    <Form.Item name="video">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter Video URL..."
                                                            value={videoUrl}
                                                            onChange={(e) => setVideoUrl(e.target.value)}
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                        />

                                                    </Form.Item>

                                                    {videoUrl && (
                                                        <div className="mt-4 ">
                                                            {isYouTube(videoUrl) || isVimeo(videoUrl) ? (
                                                                <iframe
                                                                    src={getEmbedUrl(videoUrl)}
                                                                    title="Video Preview"
                                                                    className="w-full h-96 rounded-lg shadow-lg"
                                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                    allowFullScreen
                                                                />
                                                            ) : (
                                                                <video
                                                                    src={videoUrl}
                                                                    controls
                                                                    className="w-full rounded-lg shadow-lg"
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                </>

                                            }
                                            {field.key === "audio" &&

                                                <>
                                                    <Form.Item name="audio">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter SoundCloud URL..."
                                                            value={audioUrl}
                                                            onChange={(e) => setAudioUrl(e.target.value)}
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                        />
                                                    </Form.Item>

                                                    {audioUrl && (
                                                        <div className="mt-4">
                                                            {isSoundCloud(audioUrl) ? (
                                                                <iframe
                                                                    width="100%"
                                                                    height="166"
                                                                    scrolling="no"
                                                                    frameBorder="no"
                                                                    allow="autoplay"
                                                                    src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(audioUrl)}`}
                                                                    className="rounded-lg shadow-lg"
                                                                ></iframe>
                                                            ) : (
                                                                <audio
                                                                    src={audioUrl}
                                                                    controls
                                                                    className="w-full rounded-lg shadow-lg"
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                </>

                                            }
                                            {field.key === "facebook" && (
                                                <>
                                                    <Form.Item name="facebook">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter Facebook URL..."
                                                            value={facebookUrl}
                                                            onChange={(e) => setFacebookUrl(e.target.value)}
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter

                                                        />
                                                    </Form.Item>

                                                    {facebookUrl && (
                                                        <FacebookEmbed url={facebookUrl} width={500} key={facebookUrl} />
                                                    )}
                                                </>
                                            )}

                                            {field.key === "twitter" && (
                                                <>
                                                    <Form.Item name="twitter">
                                                        <Input type="text"
                                                            placeholder="Enter Twitter URL..."
                                                            value={twitterUrl}
                                                            onChange={(e) => setTwitterUrl(e.target.value)}
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter

                                                        />
                                                    </Form.Item>
                                                    {twitterUrl && (
                                                        <XEmbed url={twitterUrl} width={500} key={twitterUrl} />
                                                    )}
                                                </>
                                            )}

                                            {field.key === "instagram" && (
                                                <>
                                                    <Form.Item name="instagram">

                                                        <Input type="text"
                                                            placeholder="Enter Instagram URL..."
                                                            value={instagramUrl}
                                                            onChange={(e) => setInstagramUrl(e.target.value)}
                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter

                                                        />
                                                    </Form.Item>
                                                    {instagramUrl && (
                                                        <InstagramEmbed url={instagramUrl} width={500} key={instagramUrl} />
                                                    )}
                                                </>
                                            )}

                                            {field.key === "highlight" && (
                                                <Form.Item name="highlight">
                                                    <Input.TextArea
                                                        placeholder="Enter highlighted text..."
                                                        autoSize={{ minRows: 3, maxRows: 6 }} // Auto-adjusts height
                                                        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                    />
                                                </Form.Item>
                                            )}

                                            {field.key === "blockquote" && (

                                                <Form.Item name="blockquote">
                                                    <Input.TextArea
                                                        placeholder="Enter blockquote..."
                                                        autoSize={{ minRows: 3, maxRows: 6 }} // Auto-adjusts height
                                                        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // ⛔ Prevent Enter
                                                    />
                                                </Form.Item>

                                            )}
                                            {field.key === "latest-news" && (
                                                <>

                                                    <Form.Item name="latestNews">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter heading"

                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                                                        />
                                                    </Form.Item>

                                                </>
                                            )}
                                            {field.key === "category-news" && (
                                                <>
                                                    <Form.Item name="categoryNews">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter heading"

                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                                                        />
                                                    </Form.Item>

                                                </>
                                            )}
                                            {field.key === "most-read-news" && (
                                                <>
                                                    <Form.Item name="mostReadNews">
                                                        <Input
                                                            type="text"
                                                            placeholder="Enter heading"

                                                            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                                                        />
                                                    </Form.Item>

                                                </>
                                            )}
                                            {field.key === "relpost" && (
                                                <>

                                                    <div className='mb-2'>

                                                        <Form.Item name="stories">
                                                            <Input
                                                                type="text"
                                                                placeholder="Enter title"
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
                                                                    addField(item.key, item.label);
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
                                                                            onClick={() => addField(sub.key, sub.label)}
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

                                </>
                            ))}
                        </div >

                    </div>

                    <div className="w-1/5">
                        {/* Submit Button */}

                        <Form.Item shouldUpdate={false}>
                            <Dropdown overlay={addHandler} trigger={["click"]}>
                                <button type="button" className="btn" onClick={(e) => e.stopPropagation()}>
                                    Save <IoIosArrowDown />
                                </button>
                            </Dropdown>
                        </Form.Item>

                        
                        {/* Story Type */}
                        <Form.Item label="Story Type" name="storyType"
                            rules={[{ required: true, message: 'Please select story type' }]}
                        >
                            <Select placeholder="Choose..."
                                allowClear
                                showSearch
                                optionFilterProp="children"
                                filterOption={(input: string, option: any) =>
                                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                }
                            >
                                {storyType?.map((type) => (
                                    <Select.Option key={type.storyTypeID} value={type.storyTypeID}>
                                        <span className='text-sm  '>{type.storyTypeNameHindi}</span>   <span className='text-xs  '>({type.storyTypeName})</span>
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>

                        {/* Primary Category */}
                        <Form.Item label="Primary Category" name="primaryCategory"
                            rules={[{ required: true, message: "Please select primary category!" }]}
                        >
                            <Select placeholder="Choose..."
                                allowClear
                                showSearch
                                optionFilterProp="children"
                                filterOption={(input: string, option: any) =>
                                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                }
                            >
                                {primaryCategory?.map((category) => (
                                    <Select.Option key={category.primaryCategoryID} value={category.primaryCategoryID}>
                                        {category.primaryCategoryNameHindi}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>

                        {/* Secondary Category */}
                        <Form.Item
                            label="Secondary Category"
                            name="secondaryCategory"
                        >
                            {/* Scrollable container */}
                            <div className="max-h-[100px] overflow-y-auto p-2 rounded space-y-1">
                                <Checkbox.Group className='flex-col' options={secondaryCategory} onChange={handleSecondaryCategoryChange} // ✅ Handle selection change
                                />
                            </div>
                        </Form.Item>


                        {reporters.map((rep) => (
                            <div key={rep.id} >

                                {reporters.length > 1 && (
                                    <button className='flex w-full  pr-2 justify-end  hover:text-red-500  p-1 rounded-full   ' onClick={() => removeReporter(rep.id)}>
                                        <MdDeleteForever size={15} />
                                    </button>
                                )}
                                <Form.Item label="Reporter/Source" name={`reporter-${rep.id}`} >

                                    <Select placeholder="Choose..."
                                        allowClear
                                        showSearch
                                        optionFilterProp="children"
                                        filterOption={(input: string, option: any) =>
                                            option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                        }
                                    >
                                        {reporter?.map((report) => (
                                            <Select.Option key={report.reporterID} value={report.reporterID}>
                                                {report.reporterNameHindi}
                                            </Select.Option>
                                        ))}
                                    </Select>


                                </Form.Item>

                                <Form.Item label="Contribution Amount" name={`contributionAmount-${rep.id}`} >
                                    <Input
                                        type="number"
                                        placeholder="Enter amount"
                                        min="0"
                                        onChange={(e) => {
                                            const value = Number(e.target.value);
                                            if (value < 0) {
                                                e.target.value = "0"; // Prevents negative values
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
                                optionFilterProp="children"
                                filterOption={(input: string, option: any) =>
                                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                                }>
                                {tranlator?.map((translator) => (
                                    <Select.Option key={translator.tranlatorID} value={translator.tranlatorID}>
                                        {translator.tranlatorNameHindi}
                                    </Select.Option>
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

                        <Form.Item
                            name="leadImage"
                            className="h-32 border-dashed border flex items-center justify-center"
                        // rules={[{ required: true, message: 'Select lead image' }]}
                        >
                            <label
                                className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                                onClick={() => setOpen(true)} // ✅ Click karne par Drawer ya File Upload khul jayega
                            >
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="h-28 w-auto object-cover rounded-md shadow-md"
                                    />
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


                            <div className="flex  items-start gap-3">
                                <input
                                    type="file"
                                    id="category-image"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={handleFileChange}
                                />
                                {error && <p className="text-red-500 w-1/2 text-sm">{error}</p>}
                                {preview && (
                                    <div className="relative w-40 h-32 border border-gray-300 rounded-md overflow-hidden shadow-md">
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />

                                        <button
                                            onClick={handleRemove}
                                            className="absolute -top-2 -right-2 bg-white border border-gray-300 text-red-500 rounded-full shadow-md p-1 hover:bg-red-100 transition"
                                        >
                                            <IoIosClose size={20} />
                                        </button>
                                    </div>
                                )}

                                <label
                                    htmlFor="category-image"
                                    className="bg-blue-100 text-blue-700 border-blue-300 border flex gap-2 w-fit rounded-md px-3 py-2 cursor-pointer   "
                                >
                                    <PlusOutlined />
                                    <span >Upload file </span>
                                </label>
                            </div>

                            <div>

                                <div className="mt-20 grid grid-cols-3 gap-3 auto-rows-[100px] md:auto-rows-[150px] lg:auto-rows-[140px]">
                                    {imageList.length > 0 ? (
                                        imageList.map((image: any, index: number) => (
                                            <div
                                                key={index}
                                                className={`relative border border-gray-300 rounded-md overflow-hidden shadow-sm ${getGridStyles(index)}`}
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


