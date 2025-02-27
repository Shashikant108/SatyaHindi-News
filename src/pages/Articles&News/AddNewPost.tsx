
import { Form, Input, Select, Checkbox, Dropdown, Menu } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { IoIosArrowDown, IoMdAdd } from 'react-icons/io';
import featuredFetch from '../../utils/featured-fetch';
import { ApiResult } from '../../utils/api-common';
import { useState } from 'react';




export default function AddNewPost() {

    const [file, setFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    console.log("image", imageUrl)



    const [form] = Form.useForm();


    const menu = (
        <Menu
            onClick={(e) => console.log("Selected:", e.key)} // Handle actions here
        >
            <Menu.Item key="option 1">option 1</Menu.Item>
            <Menu.Item key="option 2">option 2</Menu.Item>
        </Menu>
    );


    const addHandler = (
        <Menu
            onClick={(e) => console.log("Selected:", e.key)} // Handle actions here
        >
            <Menu.Item key="save">Save</Menu.Item>
            <Menu.Item key="save_exit">Save & Exit</Menu.Item>
            <Menu.Item key="exit">Exit</Menu.Item>
        </Menu>
    );
    const secondaryCategories = [
        { label: "#MeToo", value: "meToo" },
        { label: "अपनी बात", value: "apniBaat" },
        { label: "अलोकिक विचार", value: "alokikVichar1" },
        { label: "अलोकिक विचार", value: "alokikVichar2" },
        { label: "अलोकिक विचार", value: "alokikVichar3" },
        { label: "अलोकिक विचार", value: "alokikVichar4" },
        { label: "अलोकिक विचार", value: "alokikVichar5" }
    ];
    const handleSubmit = (values: any) => {
        console.log('Form Values:', values);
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

    return (


        <div className=" p-4 bg-white rounded-md ">
            <div className="mb-10 font-semibold text-gray-600">Add New Post</div>

            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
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
                        <Form.Item label="Synopsis" name="synopsis" className='mb-12'
                        >
                            <ReactQuill className="h-24 mb-3" theme="snow" placeholder="Enter synopsis" />
                        </Form.Item>

                        {/* Writers */}
                        <Form.Item label="Writers" name="writers">
                            <Input placeholder="Comma separated" />
                        </Form.Item>

                        {/* Lead Video URL */}
                        <Form.Item label="Lead Video URL" name="videoUrl">
                            <Input placeholder="Enter video URL (YouTube, Vimeo, etc.)" />
                        </Form.Item>

                        <Form.Item className='flex justify-center '>
                            <Dropdown overlay={addHandler} trigger={['click']}>
                                <button className="bg-[#C1064F] flex items-center text-white font-semibold justify-center gap-2 py-2 px-3  rounded-md ">
                                    <IoMdAdd className='size-5 font-bold' />
                                    <IoIosArrowDown />
                                </button>
                            </Dropdown>
                        </Form.Item>
                    </div>

                    <div className="w-1/5">
                        {/* Submit Button */}
                        <Form.Item>
                            <Dropdown overlay={menu} trigger={['click']}>
                                <button className="btn ">
                                    Save <IoIosArrowDown />
                                </button>
                            </Dropdown>
                        </Form.Item>
                        {/* Story Type */}
                        <Form.Item label="Story Type" name="storyType">
                            <Select placeholder="Choose...">
                                <Select.Option value="type1">Type 1</Select.Option>
                                <Select.Option value="type2">Type 2</Select.Option>
                            </Select>
                        </Form.Item>

                        {/* Primary Category */}
                        <Form.Item label="Primary Category" name="primaryCategory">
                            <Select placeholder="Choose...">
                                <Select.Option value="category1">Category 1</Select.Option>
                                <Select.Option value="category2">Category 2</Select.Option>
                            </Select>
                        </Form.Item>

                        {/* Secondary Category */}
                        <Form.Item
                            label="Secondary Category"
                            name="secondaryCategory"
                            rules={[{ required: true, message: "Please select at least one category!" }]}
                        >
                            {/* Scrollable container */}
                            <div className="max-h-[100px] overflow-y-auto p-2  rounded space-y-1">
                                <Checkbox.Group options={secondaryCategories} />
                            </div>
                        </Form.Item>

                        {/* Reporter/Source */}
                        <Form.Item label="Reporter/Source" name="reporter">
                            <Select placeholder="Choose...">
                                <Select.Option value="source1">Source 1</Select.Option>
                                <Select.Option value="source2">Source 2</Select.Option>
                            </Select>
                        </Form.Item>

                        {/* Contribution Amount */}
                        <Form.Item label="Contribution Amount" name="contributionAmount">
                            <Input type="number" placeholder="Enter amount" />
                        </Form.Item>

                        <Form.Item>
                            <button className="btn" type="button">
                                Add Reporter
                            </button>
                        </Form.Item>

                        {/* Translator/Other */}
                        <Form.Item label="Translator/Other" name="translator">
                            <Select placeholder="Choose...">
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


