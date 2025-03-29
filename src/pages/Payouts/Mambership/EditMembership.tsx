import React, { useEffect } from "react";
import { Form, Input, InputNumber, Switch, Row, Col, message } from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import ReactQuill from "react-quill";


interface MembershipFormValues {
  name: string;
  nameLng: string;
  type: string;
  descriptionTitle: string;
  descriptionPoints: string;
  price: number;
  status: boolean;
  setOpen: (open: boolean) => void;
  fetchMemberships: any
  record: any
}

// interface AddMembershipProps {
//   setOpen: (open: boolean) => void;
// }

const AddMembership: React.FC<MembershipFormValues> = ({ setOpen, record, fetchMemberships }) => {

  
  useEffect(()=>{
    Membershipsdetails();
  },[record.ID])

  const Membershipsdetails = async () => {
    const response = await featuredFetch<{
    }>({
      input: `membership/list-details?memberId=${record.ID}`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });
    if (response?.status === 1) {
      if (record) {
        let descriptionTitle = "";
        let descriptionPoints = "";
    
        try {
          const descriptionObj = JSON.parse(record.description);
          descriptionTitle = descriptionObj.title || "";
          descriptionPoints = descriptionObj.points ? descriptionObj.points.join("\n") : "";
        }
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
    
        form.setFieldsValue({
          name: record.name,
          nameLng: record.nameLng,
          type: record.type,
          price: record.price,
          status: record.status,
          descriptionTitle,
          descriptionPoints,
        });
      }
  };
};

  const [form] = Form.useForm<MembershipFormValues>();

  const handleFinish = async (values: MembershipFormValues) => {
    const payload = {
      name: values.name,
      nameLng: values.nameLng,
      type: "सदस्यता",
      description: {
        title: values.descriptionTitle,
        points: values.descriptionPoints.split("\n"),
      },
      price: values.price,
      status: values.status ? 1 : 0,
    };

    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `membership/update?ID=${record.ID}`,
        init: {
          method: 'PUT',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response.status===1) {
        message.success("Membership added successfully");
        // form.resetFields();
        fetchMemberships();
        setOpen(false);
      } else {
        message.error(response.message || "Failed to add membership",2);
      }
    } catch (error: any) {
          error
            ?.split(",")
            .map((e: string) => e.trim())
            .forEach((err: string) => message.error(err));
          // console.log(error);
        }
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item label="Name (Hindi)" name="nameLng" rules={[{ required: true, message: "Please enter name" }]}> 
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Name (English)" name="name" rules={[{ required: true, message: "Please enter localized name" }]}> 
            <Input />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* <Col span={12}>
          <Form.Item label="Type  (Hindi)" name="type" rules={[{ required: true, message: "Please enter type" }]}> 
            <Input />
          </Form.Item>
        </Col> */}
        <Col span={12}>
          <Form.Item label="Description Title (Hindi)" name="descriptionTitle" rules={[{ required: true, message: "Please enter description title" }]}> 
            <Input />
          </Form.Item>
        </Col>

          <Col span={12}>
                  <Form.Item label="Price" name="price" rules={[{ required: true, message: "Please enter price" }]}> 
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
      </Row>

      {/* <Form.Item label="Description Points (one per line)" name="descriptionPoints" rules={[{ required: true, message: "Please enter description points" }]}> 
        <Input.TextArea rows={4} />
      </Form.Item> */}

      <div className="grid grid-cols-1 md:grid-cols-1">
                        <Form.Item
                          label="Description Points (one per line in hindi)"
                          name="descriptionPoints"
                          className="font-semibold text-gray-700"
                          rules={[
                            { required: true, message: "Please Enter Description" },
                          ]}
                        >
                          <ReactQuill
                            theme="snow"
                            className="font-normal"
                            style={{ height: "190px", marginBottom: "45px " }}
                            placeholder="Enter Details..."
                          />
                        </Form.Item>
      
                      </div>

      <Row gutter={24}>
        {/* <Col span={12}>
          <Form.Item label="Price" name="price" rules={[{ required: true, message: "Please enter price" }]}> 
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Col> */}
        <Col span={12}>
          <Form.Item label="Status" name="status" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Col>
      </Row>
     
      <div className="flex justify-end gap-2 mt-4">
        <button className="hover:bg-red-600 text-white px-4 py-2 btn rounded-md">
          Update
        </button>
      </div>
    </Form>
  );
};

export default AddMembership;
