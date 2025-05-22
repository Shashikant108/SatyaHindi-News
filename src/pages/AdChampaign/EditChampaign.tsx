import { Input, Form, Row, Col, message, Select, InputNumber } from "antd";
import React, { useEffect, useState } from "react";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

interface AddStaticProps {
  fetchdata: () => void;
  open: boolean;
  setIsEditDrawerOpen: any;
  editRecord: any
}

const EditChampaign: React.FC<AddStaticProps> = ({
  fetchdata,
  open,
  setIsEditDrawerOpen,
  editRecord,
}) => {
  const [form] = Form.useForm();
  const [selectedRate, setSelectedRate] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      form.resetFields();
      setSelectedRate(null); 
    }
  }, [form, open]);

  useEffect(() => {
    fetchDetails();
  }, [editRecord]);


  const fetchDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `/campaign/${editRecord.id}/details`,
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
        const data = response.payload;
  
        // Define rateType explicitly as a union type
        let rateType: "cpc" | "cpm" | null = null;
        let rate = 0;
  
        if (data.cpcRate > 0) {
          rateType = "cpc";
          rate = data.cpcRate;
        } else if (data.cpmRate > 0) {
          rateType = "cpm";
          rate = data.cpmRate;
        }
  
        // Set form values
        form.setFieldsValue({
          name: data.adCompany,
          currency: data.currency, 
          rateType,
          rate,
        });
  
        // Update state with valid type
        setSelectedRate(rateType);
      } else {
        message.error("Failed to fetch campaign details or invalid status");
      }
    } catch (error:any)
      {
         if (typeof error === "string") {
           error
             .split(",")
             .map((e: string) => e.trim())
             .forEach((err: string) => message.error(err));
         }
       }
  };
  

  const onFinish = async (values: any) => {
    const payload = {
      adCompany: values.name,
      cpcRate: selectedRate === "cpc" ? values.rate : 0, 
      cpmRate: selectedRate === "cpm" ? values.rate : 0, 
      currency: values.currency,
    };

    try {
      const response = await featuredFetch({
        input: `/campaign/${editRecord.id}/update`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        message.success("Campaign added successfully!");
        form.resetFields();
        setSelectedRate(null);
        fetchdata();
        setIsEditDrawerOpen(false);
      } else {
        message.error(response.message);
      }
    } 
     catch (error: any)
      {
         if (typeof error === "string") {
           error
             .split(",")
             .map((e: string) => e.trim())
             .forEach((err: string) => message.error(err));
         }
       }
  };

  return (
    <div className="bg-white rounded p-4">
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="Company Name"
              rules={[{ required: true, message: "Please enter company name" }]}
            >
              <Input placeholder="Enter here" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="currency"
              label="Currency"
              rules={[{ required: true, message: "Please select a currency" }]}
            >
              <Select className="w-full" placeholder="Select Currency">
                <Select.Option value="INR">INR</Select.Option>
                <Select.Option value="USD">USD</Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="rateType"
              label="Select Rate Type"
              rules={[{ required: true, message: "Please select a rate type" }]}
            >
              <Select
                placeholder="Select Rate Type"
                onChange={(value) => {
                  setSelectedRate(value);
                  form.setFieldsValue({ rate: undefined }); 
                }}
              >
                <Select.Option value="cpm">CPM Rate</Select.Option>
                <Select.Option value="cpc">CPC Rate</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="rate"
              label={selectedRate === "cpc" ? "CPC Rate" : "CPM Rate"}
              rules={[{ required: true, message: "Please enter a rate" }]}
            >
              <InputNumber
                placeholder="Enter Rate"
                className="w-full"
                min={0}
                disabled={!selectedRate}
              />
            </Form.Item>
          </Col>
        </Row>

        <div className="flex justify-start">
          <button type="submit" className="btn mt-10">
            Save
          </button>
        </div>
      </Form>
    </div>
  );
};

export default EditChampaign;



