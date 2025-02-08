import { Form, Input, Select } from 'antd'
import ReactQuill from 'react-quill';
import { Link } from 'react-router-dom';

export default function ManageSeo() {

    const [form] = Form.useForm();

    const handleSave = (values: any) => {
        console.log("SEO Data Submitted:", values);
    };
    return (
        <div>
            <div className=" p-4 bg-white rounded-md ">
                <div className='mb-10 font-semibold text-gray-600 flex gap-10'>
                    <div className="text-red-600">Manage SEO</div>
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

                        {/* Page URL */}

                        <Form.Item label="Page URL" name="url">
                            <Input placeholder="this-is-a-sample-news-article" />
                        </Form.Item>

                        {/* Meta Title */}
                        <Form.Item label="Meta Title" name="metaTitle">
                            <Input placeholder="Enter meta title" />
                        </Form.Item>
                    </div>

                    {/* Description */}
                    <Form.Item label="Description" name="metaDescription">

                        <ReactQuill theme="snow" className='h-24 mb-10' placeholder="Enter meta description" />

                    </Form.Item>

                    <div className='grid grid-cols-3 gap-4'>



                        {/* Keywords */}
                        <Form.Item label="Keywords" name="keywords">
                            <Input placeholder="Comma separated" />
                        </Form.Item>

                        {/* Tags */}
                        <Form.Item label="Tags (Only English)" name="tags">
                            <Input placeholder="Comma separated" />
                        </Form.Item>

                        {/* Standout Article */}
                        <Form.Item label="Is standout article?" name="standout">
                            <Select>
                                <Select.Option value="Yes">Yes</Select.Option>
                                <Select.Option value="No">No</Select.Option>
                            </Select>
                        </Form.Item>
                    </div>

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
