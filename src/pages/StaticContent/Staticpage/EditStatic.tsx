// import React, { useEffect } from "react";
import { Input, Form, Row, Col} from "antd";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

// interface AddUserProps {
//   setOpen: (open: boolean) => void;
//   fetchUsers: any;
//   open: boolean;
// }

const EditStatic = () => {
  const [form] = Form.useForm();

  // useEffect(() => {
  //   if (open) {
  //     form.resetFields();
  //   }
  // }, [open]);

  return (
    <div className="bg-white rounded p-4">
      
      <Form
        form={form}
        name="addContentForm"
        layout="vertical"
        initialValues={{
          pageNameHindi: "",
          pageNameEnglish: "",
          description: "",
          status: false,
          visibility: "Visible",
          redirectionUrl: "",
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="titleNameHindi"
              label="Title (In Hindi)"
              rules={[{ required: true, message: "Please enter page name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="titleNameEnglish"
              label="Title (In English)"
              rules={[{ required: true, message: "Please enter page name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="pagecontent"
          label="Content"
          rules={[{ required: true, message: "Please enter a description" }]}
        >
          <ReactQuill theme="snow" placeholder="Enter page description..." className="h-32" />
        </Form.Item>


       
          <div className="flex justify-end ">
            <button type="button" className="btn mt-10">Update</button>
          </div>
       
      </Form>
    </div>
  );
};

export default EditStatic;
