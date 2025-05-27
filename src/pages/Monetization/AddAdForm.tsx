import { Form, Input, message, Select, Switch } from "antd";

import { RxCross2 } from "react-icons/rx";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { useEffect, useState } from "react";
// import React from "react";

interface FormProps {
    setDrawerOpen: (open: boolean) => void; 
    fetchAdvertiment:any;
    form: any; // If you know the exact type, replace `any` with `FormInstance`
}

export default function AddAdForm({ form, setDrawerOpen, fetchAdvertiment }: FormProps) {
    // const { Option } = Select

    const [campaignList, setCampaignList] = useState<{
        rate: any;
        currency: string;
        mode: any; CampaignListID: number; CampaignListName: string;
    }[]>([]);



    useEffect(() => {

        fetchCampaignList()
    }, [setDrawerOpen])




    const fetchCampaignList = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `campaign/list/basic`,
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
                const CampaignData = response.payload.map((Campaign: any) => ({
                    CampaignListID: Campaign.ID,
                    CampaignListName: Campaign.name,
                    mode: Campaign.mode, 
                    rate: Campaign.rate,
                    currency: Campaign.currency,
                }));

                setCampaignList(CampaignData)
            }
        }
         catch (error: any) {
            message.error(error);
        }
    };

    const handleCampaignChange = (campaignID: number) => {
        const selectedCampaign = campaignList.find((campaign) => campaign.CampaignListID === campaignID);

        if (selectedCampaign) {
            form.setFieldsValue({
                mode: selectedCampaign.mode, 
                rate: selectedCampaign.rate,
                currency: selectedCampaign.currency,
            });
        }
    };

    const handleCampaignClear = () => {
        form.setFieldsValue({
            mode: "",
            rate: "", 
        });
    };


    const onFinish = async () => {

        try {

            const values = await form.validateFields();
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                message.error("Authentication failed. Please log in again");
                return;
            }

            // Prepare the request data based on the form values
            let requestData = {
                adName: values.advertisementName,
                campaignId: values.campaign,
                status: values.status===true ? 1 : 0,
                mode: values.mode,
                rate: values.rate,
                dimW: values.width,
                dimH: values.height,
                adScript: values.adCode,
                currency: values.currency,
            };

            console.log("📤 Sending Data:", requestData);

            // Make the API request to add the election
            const response = await featuredFetch<ApiResult<any>>({
                input: "advertisement/new",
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
                fetchAdvertiment()
                setDrawerOpen(false)
                form.resetFields();

            }
        } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
    };

    return (
        <Form  form={form}
        name="addContentForm"
        layout="vertical"
        onFinish={onFinish} >

            <div className="">
                <Form.Item label="Advertisement Name" name="advertisementName" rules={[{ required: true, message: "Enter Advertisement Name" }]}>
                    <Input />
                </Form.Item>
            </div>



            <div className="grid grid-cols-3 gap-4">
                <Form.Item label="Campaign" name="campaign" rules={[{ required: true }]}>
                    <Select
                        placeholder="Choose..."
                        allowClear
                        showSearch
                        optionFilterProp="children"
                        filterOption={(input: any, option: any) =>
                            option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                        }
                        onChange={handleCampaignChange} // ✅ Update mode & rate on change
                        onClear={handleCampaignClear}
                    >
                        {campaignList?.map((campaign) => (
                            <Select.Option key={campaign.CampaignListID} value={campaign.CampaignListID}>
                                {campaign.CampaignListName}
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item label="Mode" name="mode" rules={[{ required: true }]}>
                    <Input disabled />
                </Form.Item>
                 <div className="flex gap-4">
                <Form.Item label="Rate" name="rate" rules={[{ required: true }]} className="w-1/2">
                    <Input />
                </Form.Item>
                {/* <Form.Item label="Rate" name="rate" rules={[{ required: true }]} className="w-1/2">
                    <Input />
                </Form.Item> */}
                <Form.Item
                             className="w-1/2"
                              name="currency"
                              label="Currency"
                              rules={[{ required: true, message: "Please select a currency" }]}
                            >
                              <Select className="w-full" placeholder="Select Currency">
                                <Select.Option value="INR">INR</Select.Option>
                                <Select.Option value="USD">USD</Select.Option>
                              </Select>
                            </Form.Item>
                </div>
            </div >
            <div className="grid grid-cols-3 gap-4">
                <Form.Item label="Dimension" required className="col-span-1 w-full">

                    <div className="flex">

                        <Form.Item
                            name="width"
                            rules={[{ required: true, message: "Width is required" }]}

                        >
                            <Input placeholder="Width" suffix="px" className=" " type="Number"
                                min={1} />
                        </Form.Item>
                        <div className=" mt-2 px-[5px]"><RxCross2 />
                        </div>
                        <Form.Item
                            name="height"
                            rules={[{ required: true, message: "Height is required" }]}

                        >
                            <Input placeholder="Height" suffix="px" className=""
                                type="Number"
                                min={1}

                            />
                        </Form.Item>
                    </div>

                    <Form.Item label="Status" name="status" valuePropName="checked" rules={[{ required: true }]}>
                        <Switch
                            onChange={(checked) => form.setFieldsValue({ status: checked ? 1 : 0 })}
                        />
                    </Form.Item>
                </Form.Item>


                <Form.Item label="Ad Code" name="adCode" className="col-span-2" rules={[{ required: true }]}>
                    <Input.TextArea rows={5} />
                </Form.Item>

            </div>

            <Form.Item>
                    <div className="flex justify-start">
          <button type="submit" className="btn mt-10">Save</button>
        </div>
            </Form.Item>
        </Form >
    );
}
