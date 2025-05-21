import { useState } from "react";
import { Form, Input, Upload, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import type { UploadFile, UploadProps } from "antd/es/upload/interface";
import { Link } from "react-router-dom";

const getBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });


interface PersonalInfoFormProps {
    isEditing: boolean;
}

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ isEditing }) => {
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [previewImage, setPreviewImage] = useState<string | undefined>(undefined);

    const beforeUpload = (file: File) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("You can only upload image files!");
        }
        return isImage || Upload.LIST_IGNORE;
    };

    const handleImageChange: UploadProps["onChange"] = async ({ fileList: newFileList }) => {
        setFileList(newFileList.slice(-1)); // Only keep the latest one
        if (newFileList.length > 0 && newFileList[0].originFileObj) {
            const preview = await getBase64(newFileList[0].originFileObj);
            setPreviewImage(preview);
        }
    };

    const onFinish = (values: any) => {
        console.log("Form Values:", values);
        console.log("Profile Image:", fileList[0]?.originFileObj);
        message.success("Form submitted successfully!");
    };

    return (
        <Form layout="vertical" onFinish={onFinish} className="px-6">

            <div className="grid grid-cols-2 gap-6 ">

                <Form.Item label="First Name (English)" name="firstNameEn" rules={[{ required: true, message: "Please enter First Name" }]}>
                    <Input disabled={!isEditing} />
                </Form.Item>

                <Form.Item label="First Name (Hindi)" name="firstNameHi" rules={[{ required: true, message: "Please enter First Name in Hindi" }]}>
                    <Input disabled={!isEditing} />
                </Form.Item>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <Form.Item label="Last Name (English)" name="lastNameEn" rules={[{ required: true, message: "Please enter Last Name" }]}>
                    <Input disabled={!isEditing} />
                </Form.Item>

                <Form.Item label="Last Name (Hindi)" name="lastNameHi" rules={[{ required: true, message: "Please enter Last Name in Hindi" }]}>
                    <Input disabled={!isEditing} />
                </Form.Item>

            </div>
            <Form.Item label="Phone Number" name="phone" rules={[{ required: true, message: "Please enter phone number" }]}>
                <Input disabled={!isEditing} />
            </Form.Item>

            <Form.Item label="Profile Photo">
                <Upload
                    listType="picture-circle"
                    beforeUpload={beforeUpload}
                    onChange={handleImageChange}
                    fileList={fileList}
                >
                    {fileList.length >= 1 ? null : (
                        <div>
                            <PlusOutlined />
                            <div style={{ marginTop: 8 }}>Upload</div>
                        </div>
                    )}
                </Upload>
                {previewImage && (
                    <img
                        src={previewImage}
                        alt="Preview"
                        style={{ width: "100px", height: "100px", marginTop: "10px", borderRadius: "50%" }}
                    />
                )}
            </Form.Item>

            <div>
                <Link to="/account/forgot-password" className="text-sm font-medium text-red-500 hover:underline">
                    Forgot password?
                </Link>
            </div>

            <Form.Item>
                <button className="btn" onClick={(e) => e.preventDefault()}>Save</button>
            </Form.Item>
        </Form>
    );
};

export default PersonalInfoForm;
