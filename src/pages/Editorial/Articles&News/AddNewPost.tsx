
// import { Form, Input, Select, Checkbox, Dropdown, Menu, message } from 'antd';
// import { PlusOutlined } from '@ant-design/icons';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';
// import { IoIosArrowDown } from 'react-icons/io';
// import { useEffect, useState } from 'react';
// import { AiOutlineFileImage, AiOutlineVideoCamera, AiOutlineLink, AiOutlineTwitter, AiOutlineInstagram, AiOutlineHighlight, AiOutlineBarChart } from "react-icons/ai";
// import { FaFacebookF } from "react-icons/fa";
// import { ImMagicWand } from "react-icons/im";
// import { GrBlockQuote } from "react-icons/gr";
// import { MdMoreVert, MdOutlineAutoStories, MdOutlineNewspaper, MdOutlineCategory, MdDeleteForever } from "react-icons/md";
// import { PiParagraph, PiSoundcloudLogo } from "react-icons/pi";
// import { IoIosAttach } from "react-icons/io";
// import featuredFetch from '../../../utils/featured-fetch';
// import { ApiResult } from '../../../utils/api-common';
// import { v4 as uuidv4 } from "uuid"; // ✅ Unique ID Generator


// export default function AddNewPost() {

//     const iconsMap: any = {
//         PiParagraph,
//         IoIosAttach,
//         AiOutlineFileImage,
//         AiOutlineVideoCamera,
//         PiSoundcloudLogo,
//         AiOutlineLink,
//         FaFacebookF,
//         AiOutlineTwitter,
//         AiOutlineInstagram,
//         ImMagicWand,
//         GrBlockQuote,
//         AiOutlineHighlight,
//         MdMoreVert,
//         MdOutlineAutoStories,
//         MdOutlineNewspaper,
//         MdOutlineCategory,
//         AiOutlineBarChart,
//     };
//     const [file, setFile] = useState<File | null>(null);
//     const [imageUrl, setImageUrl] = useState<string | null>(null);
//     console.log("image", imageUrl)

//     const [form] = Form.useForm();
//     const [menuItems, setMenuItems] = useState<any | null>(null);
//     const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; }[]>([]);
//     const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; }[]>([]);
//     const [secondaryCategory, setSecondaryCategory] = useState([]);

//     const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
//     const [selectedFields, setSelectedFields] = useState<{ key: string; label: string; id: string }[]>([]);

//     // ✅ Add Field with Unique ID
//     const addField = (key: string, label: string) => {
//         setSelectedFields(prevFields => [...prevFields, { key, label, id: uuidv4() }]);
//     };

//     // ❌ Remove Specific Field
//     const removeField = (id: string) => {
//         setSelectedFields(prevFields => prevFields.filter(field => field.id !== id));
//     };
//     const addHandler = (
//         <Menu
//             onClick={(e) => console.log("Selected:", e.key)} // Handle actions here
//         >
//             <Menu.Item key="save">Save</Menu.Item>
//             <Menu.Item key="save_exit">Save & Exit</Menu.Item>
//             <Menu.Item key="exit">Exit</Menu.Item>
//         </Menu>
//     );


//     const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);

//     const addReporter = () => {
//         setReporters([...reporters, { id: Date.now(), reporter: "", contributionAmount: "" }]);
//     };

//     const removeReporter = (id: number) => {
//         if (reporters.length > 1) {
//             setReporters(reporters.filter((rep) => rep.id !== id));
//         }
//     };





//     const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//         const selectedFile = e.target.files?.[0] || null;
//         if (selectedFile) {
//             setFile(selectedFile);
//             await uploadImage(selectedFile);
//         }
//     };

//     const uploadImage = async (file: File) => {
//         try {
//             const formData = new FormData();
//             formData.append("imageFile", file);

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: "media/upload",
//                 init: {
//                     method: "POST",
//                     headers: {
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                     body: formData,
//                 },
//             });

//             if (response && response.status === 1 && response.payload.length > 0) {
//                 setImageUrl(response.payload[0].url); // API response se URL set kar rahe hain
//                 console.log(response.payload[0].url, "imageurl");
//             } else {
//                 console.error("Image upload failed.");
//             }
//         } catch (error) {
//             console.error("Error uploading image:", error);
//         }
//     };

//     const fetchCategoryList = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `category/list/basic`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });
//             if (response && response.status === 1 && response.payload) {
//                 const categoryData = response.payload.map((category: any) => ({
//                     primaryCategoryID: category.ID,
//                     primaryCategoryName: category.name,

//                 }));
//                 const secondaryData = response.payload.map((category: any) => ({
//                     label: category.name,  // Required for Checkbox.Group
//                     value: category.ID,
//                 }));

//                 setPrimaryCategory(categoryData)
//                 setSecondaryCategory(secondaryData)
//             }
//         } catch (error: any) {
//             message.error(error);
//         }
//     };





//     const fetchBlockOption = async () => {

//         try {
//             // setLoading(true);

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `article/list/block-options`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });



//             if (response && response.status === 1 && response.payload) {

//                 setMenuItems(response.payload)


//             } else {
//                 console.log(response.message)
//                 console.error("Failed to fetch parentcategories.");
//             }
//         } catch (error: any) {
//             //  message.error(error);
//             console.log(error, "stateIdError")

//         }
//     };



//     const fetchStoryType = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `master-data/list/story-type`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             console.log(response, "storytype")

//             if (response && response.status === 1 && response.payload) {
//                 const StoryTypeData = response.payload.data.map((storyType: any) => ({
//                     storyTypeID: storyType.ID,
//                     storyTypeName: storyType.name,
//                 }));


//                 console.log(StoryTypeData, 'lkjhg')
//                 setStoryType(StoryTypeData)
//             }
//         } catch (error: any) {
//             message.error(error);
//         }
//     };

//     useEffect(() => {
//         fetchBlockOption()
//         fetchStoryType()
//         fetchCategoryList()
//     }, [])

//     return (

//         <div className=" p-4 bg-white  rounded-md ">
//             <div className="mb-10 font-semibold text-gray-600">Add New Post</div>

//             <Form
//                 form={form}
//                 layout="vertical"
//             >
//                 <div className="flex justify-between gap-4">
//                     <div className="w-3/4">
//                         {/* Title in Hindi */}
//                         <Form.Item
//                             label="Title (In Hindi)"
//                             name="titleHindi"
//                             rules={[{ required: true, message: 'Please enter title in Hindi' }]}
//                             className='mb-12'
//                         >
//                             <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter title in Hindi..." />
//                         </Form.Item>

//                         <Form.Item
//                             label="Short Title (In Hindi)"
//                             name="titleEnglish"
//                             rules={[{ required: true, message: 'Please enter short title in Hindi' }]}
//                             className='mb-4'

//                         >
//                             <Input placeholder="Enter title in English..." />
//                         </Form.Item>

//                         {/* Title in English */}
//                         <Form.Item
//                             label="Title (In English)"
//                             name="titleEnglish"
//                             rules={[{ required: true, message: 'Please enter title in English' }]}
//                             className='mb-4'
//                         >
//                             <Input placeholder="Enter title in English..." />
//                         </Form.Item>
//                         <Form.Item label="Description" name="description">
//                             <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter description" />
//                         </Form.Item>

//                         {/* Synopsis */}
//                         <Form.Item label="Synopsis" name="synopsis" className='mb-12'  >
//                             <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter synopsis" />
//                         </Form.Item>

//                         {/* Writers */}
//                         <Form.Item label="Writers" name="writers">
//                             <Input placeholder="Comma separated" />
//                         </Form.Item>

//                         {/* Lead Video URL */}
//                         {/* <Form.Item label="Lead Video URL" name="videoUrl">
//                             <Input placeholder="Enter video URL (YouTube, Vimeo, etc.)" />
//                         </Form.Item> */}

//                         <Form.Item className='flex justify-center '>
//                             <div className="mt-2 bg-white shadow-xl rounded-lg border border-gray-200 flex z-10 animate-fadeIn">
//                                 <div className="flex p-1">
//                                     {menuItems?.map((item: any, index: number) => {
//                                         const IconComponent = iconsMap[item.icon];
//                                         return (
//                                             <div
//                                                 key={item.key}
//                                                 className="relative group flex items-center"
//                                                 onMouseEnter={() => setOpenSubmenu(item.label)}
//                                                 onMouseLeave={() => setOpenSubmenu(null)}
//                                             >
//                                                 {/* Parent Icon with Tooltip */}
//                                                 <button
//                                                     className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2 rounded-md transition-all duration-200 relative"
//                                                     onClick={() => {
//                                                         if (!item.items) {
//                                                             addField(item.key, item.label);
//                                                         }
//                                                     }}
//                                                 >
//                                                     {IconComponent && <IconComponent className="text-gray-600 text-lg" />}
//                                                 </button>

//                                                 {/* Divider except for last item */}
//                                                 {index !== menuItems.length - 1 && <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>}

//                                                 {/* Tooltip */}
//                                                 <div className="absolute left-1/2 -bottom-10 w-fit whitespace-nowrap -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                                                     {item.label}
//                                                 </div>

//                                                 {/* Vertical Submenu */}
//                                                 {openSubmenu === item.label && item.items && (
//                                                     <div className="absolute left-0 bottom-full mt-2 bg-white shadow-md rounded-lg w-40 border border-gray-200 animate-slideDown">
//                                                         {item.items?.map((sub: any) => {
//                                                             const SubIconComponent = iconsMap[sub.icon];
//                                                             return (
//                                                                 <button
//                                                                     key={sub.key}
//                                                                     className="px-4 py-2 hover:bg-gray-100 w-full text-left rounded-md transition-all duration-200 flex items-center gap-2"
//                                                                     onClick={() => addField(sub.key, sub.label)}
//                                                                 >
//                                                                     {SubIconComponent && <SubIconComponent className="text-gray-600" />}
//                                                                     <span>{sub.label}</span>
//                                                                 </button>
//                                                             );
//                                                         })}
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         );
//                                     })}
//                                 </div>
//                             </div>
//                         </Form.Item>

//                         <div className="mt-4   rounded-lg w-full">
//                             {selectedFields.map((field) => (
//                                 <div key={field.id} className="w-full flex justify-between items-center bg-white  rounded-lg  mb-2 ">
//                                     <div className='relative w-full'>

//                                         <div className='flex justify-between items-center '>
//                                             <h2 className="text-md text-gray-700 mb-2 font-semibold">{field.label}</h2>

//                                             <button className=" hover:text-red-500  " onClick={() => removeField(field.id)}>
//                                                 <MdDeleteForever className="text-lg" />
//                                             </button>

//                                         </div>
//                                         {field.key === "paragraph" && <ReactQuill className=" mb-3" theme="snow" placeholder="Enter synopsis" />
//                                         }
//                                         {field.key === "image" && <input type="file" accept="image/*" className="border p-2 rounded w-full mt-2" />}
//                                         {field.key === "video" && <input type="file" accept="video/*" className="border p-2 rounded w-full mt-2" />}
//                                         {field.key === "audio" && <input type="text" placeholder="Enter SoundCloud URL..." className="border p-2 rounded w-full mt-2" />}
//                                         {field.key === "facebook" && <input type="text" placeholder="Enter Facebook URL..." className="border p-2 rounded w-full mt-2" />}
//                                         {field.key === "twitter" && <input type="text" placeholder="Enter Twitter URL..." className="border p-2 rounded w-full mt-2" />}
//                                         {field.key === "instagram" && <input type="text" placeholder="Enter Instagram URL..." className="border p-2 rounded w-full mt-2" />}
//                                     </div>


//                                 </div>
//                             ))}
//                         </div>

//                     </div>

//                     <div className="w-1/5">
//                         {/* Submit Button */}
//                         <Form.Item>

//                             <Dropdown overlay={addHandler} trigger={['click']}>
//                                 <button className="btn ">
//                                     Save <IoIosArrowDown />
//                                 </button>
//                             </Dropdown>
//                         </Form.Item>


//                         {/* Story Type */}
//                         <Form.Item label="Story Type" name="storyType">

//                             <Select placeholder="Choose..."
//                                 allowClear
//                                 showSearch
//                                 optionFilterProp="children"
//                                 filterOption={(input: string, option: any) =>
//                                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                                 }
//                             >
//                                 {storyType?.map((type) => (
//                                     <Select.Option key={type.storyTypeID} value={type.storyTypeID}>
//                                         {type.storyTypeName}
//                                     </Select.Option>
//                                 ))}
//                             </Select>
//                         </Form.Item>

//                         {/* Primary Category */}
//                         <Form.Item label="Primary Category" name="primaryCategory"
//                             rules={[{ required: true, message: "Please select primary category!" }]}
//                         >
//                             <Select placeholder="Choose..."
//                                 allowClear
//                                 showSearch
//                                 optionFilterProp="children"
//                                 filterOption={(input: string, option: any) =>
//                                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                                 }
//                             >
//                                 {primaryCategory?.map((category) => (
//                                     <Select.Option key={category.primaryCategoryID} value={category.primaryCategoryID}>
//                                         {category.primaryCategoryName}
//                                     </Select.Option>
//                                 ))}
//                             </Select>
//                         </Form.Item>

//                         {/* Secondary Category */}
//                         <Form.Item
//                             label="Secondary Category"
//                             name="secondaryCategory"
//                         >
//                             {/* Scrollable container */}
//                             <div className="max-h-[100px] overflow-y-auto p-2 rounded space-y-1">
//                                 <Checkbox.Group className='flex-col' options={secondaryCategory} />
//                             </div>
//                         </Form.Item>


//                         {reporters.map((rep) => (
//                             <div key={rep.id} >

//                                 {reporters.length > 1 && (
//                                     <button className='flex w-full  pr-2 justify-end  hover:text-red-500  p-1 rounded-full   ' onClick={() => removeReporter(rep.id)}>
//                                         <MdDeleteForever size={15} />
//                                     </button>
//                                 )}
//                                 <Form.Item label="Reporter/Source" name={`reporter-${rep.id}`} >
//                                     <Select placeholder="Choose...">
//                                         <Select.Option value="source1">Source 1</Select.Option>
//                                         <Select.Option value="source2">Source 2</Select.Option>
//                                     </Select>
//                                 </Form.Item>

//                                 <Form.Item label="Contribution Amount" name={`contributionAmount-${rep.id}`} >
//                                     <Input
//                                         type="number"
//                                         placeholder="Enter amount"
//                                         min="0"
//                                         onChange={(e) => {
//                                             const value = Number(e.target.value);
//                                             if (value < 0) {
//                                                 e.target.value = "0"; // Prevents negative values
//                                             }
//                                         }}
//                                     />
//                                 </Form.Item>

//                             </div>
//                         ))}

//                         <Form.Item>
//                             <button className='btn' onClick={addReporter}>
//                                 Add Reporter
//                             </button>
//                         </Form.Item>

//                         {/* Translator/Other */}
//                         <Form.Item label="Translator/Other" name="translator">
//                             <Select placeholder="Choose..." allowClear
//                                 showSearch
//                                 optionFilterProp="children"
//                                 filterOption={(input: string, option: any) =>
//                                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                                 }>
//                                 <Select.Option value="translator1">Translator 1</Select.Option>
//                                 <Select.Option value="translator2">Translator 2</Select.Option>
//                             </Select>
//                         </Form.Item>

//                         {/* Translator/Other Amount */}
//                         <Form.Item label="Translator/Other Amount" name="translatorAmount">
//                             <Input type="number" defaultValue="0" />
//                         </Form.Item>

//                         {/* Upload Lead Image */}
//                         <Form.Item className=" h-32 border-dashed border flex items-center justify-center ">
//                             <input
//                                 type="file"
//                                 id="category-image"
//                                 accept="image/*"
//                                 style={{ display: "none" }}
//                                 onChange={handleFileChange}
//                             />
//                             <label
//                                 htmlFor="category-image"
//                                 className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
//                             >
//                                 <PlusOutlined />
//                                 {file ? (
//                                     <span className="text-red-600 text-center">File Uploaded: {file.name}</span>
//                                 ) : (
//                                     "Add Lead Image "
//                                 )}
//                             </label>
//                         </Form.Item>

//                         {/* Photo Credits */}
//                         {/* <Form.Item label="Photo Credits" name="photoCredits">
//                             <Input placeholder="Enter photo credits" />
//                         </Form.Item> */}

//                         {/* Photo Caption */}
//                         <Form.Item label="Photo Caption" name="photoCaption">
//                             <Input placeholder="Enter photo caption" />
//                         </Form.Item>
//                     </div>
//                 </div>
//             </Form>
//         </div>
//     );
// }







import { Form, Input, Select, Checkbox, Dropdown, Menu, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { IoIosArrowDown } from 'react-icons/io';
import { useEffect, useState } from 'react';
import { AiOutlineFileImage, AiOutlineVideoCamera, AiOutlineLink, AiOutlineTwitter, AiOutlineInstagram, AiOutlineHighlight, AiOutlineBarChart } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";
import { ImMagicWand } from "react-icons/im";
import { GrBlockQuote } from "react-icons/gr";
import { MdMoreVert, MdOutlineAutoStories, MdOutlineNewspaper, MdOutlineCategory, MdDeleteForever } from "react-icons/md";
import { PiParagraph, PiSoundcloudLogo } from "react-icons/pi";
import { IoIosAttach } from "react-icons/io";
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { v4 as uuidv4 } from "uuid"; // ✅ Unique ID Generator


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
    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    console.log("image", imageUrl)

    const [form] = Form.useForm();
    const [menuItems, setMenuItems] = useState<any | null>(null);
    const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; }[]>([]);
    const [primaryCategory, setPrimaryCategory] = useState<{ primaryCategoryID: number; primaryCategoryName: string; }[]>([]);
    const [secondaryCategory, setSecondaryCategory] = useState([]);

    const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
    const [selectedFields, setSelectedFields] = useState<{ key: string; label: string; id: string }[]>([]);

    
    // ✅ Field add karna
    const addField = (key: string, label: string) => {
        setSelectedFields((prevFields) => [
            ...prevFields,
            { id: uuidv4(), key, label, menu: [...menuItems] }, // Menu bhi copy ho raha hai
        ]);
    };

    // ❌ Field delete karna
    const removeField = (id: string) => {
        setSelectedFields((prevFields) => prevFields.filter((field) => field.id !== id));
    };

    const addHandler = (
        <Menu
            onClick={(e) => console.log("Selected:", e.key)} // Handle actions here
        >
            <Menu.Item key="save">Save</Menu.Item>
            <Menu.Item key="save_exit">Save & Exit</Menu.Item>
            <Menu.Item key="exit">Exit</Menu.Item>
        </Menu>
    );


    const [reporters, setReporters] = useState([{ id: Date.now(), reporter: "", contributionAmount: "" }]);

    const addReporter = () => {
        setReporters([...reporters, { id: Date.now(), reporter: "", contributionAmount: "" }]);
    };

    const removeReporter = (id: number) => {
        if (reporters.length > 1) {
            setReporters(reporters.filter((rep) => rep.id !== id));
        }
    };





    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        if (selectedFile) {
            setFile(selectedFile);
            await uploadImage(selectedFile);
        }
    };

    const uploadImage = async (file: File) => {
        try {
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

                }));
                const secondaryData = response.payload.map((category: any) => ({
                    label: category.name,  // Required for Checkbox.Group
                    value: category.ID,
                }));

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
                console.log(response.message)
                console.error("Failed to fetch parentcategories.");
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

            console.log(response, "storytype")

            if (response && response.status === 1 && response.payload) {
                const StoryTypeData = response.payload.data.map((storyType: any) => ({
                    storyTypeID: storyType.ID,
                    storyTypeName: storyType.name,
                }));


                console.log(StoryTypeData, 'lkjhg')
                setStoryType(StoryTypeData)
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    useEffect(() => {
        fetchBlockOption()
        fetchStoryType()
        fetchCategoryList()
    }, [])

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
                            name="titleEnglish"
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
                        <Form.Item label="Description" name="description">
                            <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter description" />
                        </Form.Item>

                        {/* Synopsis */}
                        <Form.Item label="Synopsis" name="synopsis" className='mb-12'  >
                            <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter synopsis" />
                        </Form.Item>

                        {/* Writers */}
                        <Form.Item label="Writers" name="writers">
                            <Input placeholder="Comma separated" />
                        </Form.Item>

                        {/* Lead Video URL */}
                        {/* <Form.Item label="Lead Video URL" name="videoUrl">
                            <Input placeholder="Enter video URL (YouTube, Vimeo, etc.)" />
                        </Form.Item> */}

                        <Form.Item className='flex justify-center '>
                            <div className="mt-2 bg-white shadow-xl rounded-lg border border-gray-200 flex z-10 animate-fadeIn">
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

                        <div className="mt-4   rounded-lg w-full">
                            {selectedFields.map((field) => (
                                <div key={field.id} className="w-full flex justify-between items-center bg-white  rounded-lg  mb-2 ">
                                    <div className='relative w-full'>

                                        <div className='flex justify-between items-center '>
                                            <h2 className="text-md text-gray-700 mb-2 font-semibold">{field.label}</h2>

                                            <button className=" hover:text-red-500  " onClick={() => removeField(field.id)}>
                                                <MdDeleteForever className="text-lg" />
                                            </button>

                                        </div>
                                        {field.key === "paragraph" && <ReactQuill className=" mb-3" theme="snow" placeholder="Enter synopsis" />
                                        }
                                        {field.key === "image" && <input type="file" accept="image/*" className="border p-2 rounded w-full mt-2" />}
                                        {field.key === "video" && <input type="file" accept="video/*" className="border p-2 rounded w-full mt-2" />}
                                        {field.key === "audio" && <input type="text" placeholder="Enter SoundCloud URL..." className="border p-2 rounded w-full mt-2" />}
                                        {field.key === "facebook" && <input type="text" placeholder="Enter Facebook URL..." className="border p-2 rounded w-full mt-2" />}
                                        {field.key === "twitter" && <input type="text" placeholder="Enter Twitter URL..." className="border p-2 rounded w-full mt-2" />}
                                        {field.key === "instagram" && <input type="text" placeholder="Enter Instagram URL..." className="border p-2 rounded w-full mt-2" />}
                                    </div>


                                </div>
                            ))}
                        </div>

                    </div>

                    <div className="w-1/5">
                        {/* Submit Button */}
                        <Form.Item>

                            <Dropdown overlay={addHandler} trigger={['click']}>
                                <button className="btn ">
                                    Save <IoIosArrowDown />
                                </button>
                            </Dropdown>
                        </Form.Item>


                        {/* Story Type */}
                        <Form.Item label="Story Type" name="storyType">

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
                                        {type.storyTypeName}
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
                                        {category.primaryCategoryName}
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
                                <Checkbox.Group className='flex-col' options={secondaryCategory} />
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
                                    <Select placeholder="Choose...">
                                        <Select.Option value="source1">Source 1</Select.Option>
                                        <Select.Option value="source2">Source 2</Select.Option>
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
                                <Select.Option value="translator1">Translator 1</Select.Option>
                                <Select.Option value="translator2">Translator 2</Select.Option>
                            </Select>
                        </Form.Item>

                        {/* Translator/Other Amount */}
                        <Form.Item label="Translator/Other Amount" name="translatorAmount">
                            <Input type="number" defaultValue="0" />
                        </Form.Item>

                        {/* Upload Lead Image */}
                        <Form.Item className=" h-32 border-dashed border flex items-center justify-center ">
                            <input
                                type="file"
                                id="category-image"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
                            <label
                                htmlFor="category-image"
                                className="cursor-pointer flex flex-col justify-center items-center gap-y-3 text-gray-500 hover:text-red-700"
                            >
                                <PlusOutlined />
                                {file ? (
                                    <span className="text-red-600 text-center">File Uploaded: {file.name}</span>
                                ) : (
                                    "Add Lead Image "
                                )}
                            </label>
                        </Form.Item>

                        {/* Photo Credits */}
                        {/* <Form.Item label="Photo Credits" name="photoCredits">
                            <Input placeholder="Enter photo credits" />
                        </Form.Item> */}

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


