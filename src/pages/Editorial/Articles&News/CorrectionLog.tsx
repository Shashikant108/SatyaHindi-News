
import { DatePicker, Form, Input, message } from 'antd'
import { useEffect, useState } from 'react';
import ReactQuill from 'react-quill';
import { Link, useLocation, } from 'react-router-dom';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';


export default function CorrectionLog() {
    const [form] = Form.useForm();

    const location = useLocation();
    const selectedStory = location.state?.selectedStory; // 👈 Data le rahe hain


    useEffect(() => {
        if (selectedStory) {
            form.setFieldsValue({ storyTitle: selectedStory.title });
        }
    }, [selectedStory]);



    const handleSave = async () => {
        try {

            // Validate form fields
            const values = await form.validateFields();
            console.log(values, "ijhugytfcgvhbnjkiuyhgyhb")

            console.log(values, "ijhugyfvhbnjm")
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error(
                    "Authentication failed. Please log in again.",
                );
                return;
            }


            let requestData = {
                storyId: selectedStory?.ID,
                change_txt: values.correctionLog
            }

            console.log("📤Articles Sending Data:", requestData);

            // Make the API request to add the election
            const response = await featuredFetch<ApiResult<any>>({
                input: "article/save/log",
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

            // Handle API response
            if (response?.status === 1) {
                message.success(response.message);

                form.resetFields();

            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error
            );
        }
    };

    const [dates, setDates] = useState("");

    // Handle Date Selection
    const handleDateChange = (dateString: any) => {
        setDates(dateString); // Update input value
    };



    return (
        <div>
            <div className=" p-4 bg-white rounded-md ">
                <div className=' font-semibold text-gray-600 flex gap-10'>

                    <div className="mb-10 font-semibold text-red-600 underline">Correction Log</div>
                    <div className="">
                        <Link to="/editorial/articles-news/edit-post"
                            state={{ selectedStory }}
                        >
                            Edit Post
                        </Link>
                    </div>
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSave}
                    initialValues={{
                        standout: "No",
                    }}
                >
                    <div className='grid grid-cols-2 gap-4'>

                        {/* <Form.Item label="Story Title" name="storyTitle">
                            <Input placeholder="this-is-a-sample-news-article" />
                        </Form.Item> */}
                        <Form.Item label="Story Title" name="storyTitle">
                            <Input disabled />
                        </Form.Item>

                        <Form.Item label="Correction Logged At" name="correctionLoggedAt">
                            <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm:ss"
                                onChange={handleDateChange}
                                value={dates}
                                allowClear
                                style={{ width: "100%" }} // Full width
                            />
                        </Form.Item>
                    </div>

                    {/* Correction Log*/}
                    <Form.Item label="Correction Log" name="correctionLog">

                        <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter change log" />

                    </Form.Item>


                    {/* Save Button */}
                    <Form.Item>
                        <button className="btn">
                            Save
                        </button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    )
}
