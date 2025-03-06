
import { DatePicker, Form, Input } from 'antd'
import { useState } from 'react';
import ReactQuill from 'react-quill';
import { Link } from 'react-router-dom';
export default function CorrectionLog() {
    const [form] = Form.useForm();

    const handleSave = (values: any) => {
        console.log("SEO Data Submitted:", values);
    };
    const [dates, setDates] = useState("");

    // Handle Date Selection
    const handleDateChange = (dateString: any) => {
        setDates(dateString); // Update input value
    };
    
    return (
        <div>
            <div className=" p-4 bg-white rounded-md ">
                <div className='mb-10 font-semibold text-gray-600 flex gap-10'>


                    <div className="mb-10 font-semibold text-red-600">Correction Log</div>
                    <div className="">
                        <Link to={"/editorial/articles-news/edit-post"}>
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

                        <Form.Item label="Story Title" name="storyTitle">
                            <Input placeholder="this-is-a-sample-news-article" />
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
