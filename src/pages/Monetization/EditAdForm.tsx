
import { Form, Input, message, Select, Switch } from "antd";
import { useEffect, useState } from "react";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { RxCross2 } from "react-icons/rx";


interface FormProps {
    setDrawerOpen: (open: boolean) => void;
    form: any;
    initialData: any
}

export default function EditAdForm({ initialData, form, setDrawerOpen }: FormProps) {

    console.log(initialData, "initial")




    const [campaignList, setCampaignList] = useState<{
        rate: any;
        mode: any; CampaignListID: number; CampaignListName: string;
    }[]>([]);



    useEffect(() => {
        fetchCampaignList()
        fetchAdvertismentDetails()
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
                    mode: Campaign.mode,  // ✅ Store mode
                    rate: Campaign.rate,  // ✅ Store rate

                }));

                setCampaignList(CampaignData)
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    const handleCampaignChange = (campaignID: number) => {
        const selectedCampaign = campaignList.find((campaign) => campaign.CampaignListID === campaignID);

        if (selectedCampaign) {
            form.setFieldsValue({
                mode: selectedCampaign.mode, // ✅ Auto-fill mode
                rate: selectedCampaign.rate, // ✅ Auto-fill rate
            });
        }
    };

    const handleCampaignClear = () => {
        form.setFieldsValue({
            mode: "", // ✅ Clear mode
            rate: "", // ✅ Clear rate
        });
    };



    const fetchAdvertismentDetails = async () => {

        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `advertisement/${initialData.ID}/details`,
                init: {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                        source: "web-admin",
                    },
                },
            });

            if (response && response.status === 1) {
                const data = response.payload;
                form.setFieldsValue({
                    advertisementName: data.titleLng,
                    campaign: data.title,
                    status: data.shortTitle,
                    mode: data.description,
                    rate: data.synopsis,
                    width: data.story?.typeId,
                    height: data.pCategory?.id,
                    adCode: data.author.translatorId,
                });

            } else {
                message.error(response?.message);
            }
        } catch (error: any) {
            message.error(error);
        }
    };

    // const handleSave = async () => {

    //     try {

    //         // Validate form fields
    //         const values = await form.validateFields();

    //         // Get authentication token from local storage
    //         const token = localStorage.getItem("CMS_TOKEN");
    //         if (!token) {
    //             message.error("Authentication failed. Please log in again");
    //             return;
    //         }

    //         // Prepare the request data based on the form values
    //         let requestData = {
    //             adName: values.advertisementName,
    //             campaignId: values.campaign,
    //             status: values.status,
    //             mode: values.mode,
    //             rate: values.rate,
    //             dimW: values.width,
    //             dimH: values.height,
    //             adScript: values.adCode,
    //         };

    //         console.log("📤 Sending Data:", requestData);

    //         // Make the API request to add the election
    //         const response = await featuredFetch<ApiResult<any>>({
    //             input: "advertisement/${initialData.ID}/update",
    //             init: {
    //                 method: "POST",
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${token}`,
    //                     source: "web-admin",
    //                 },
    //                 body: JSON.stringify(requestData),
    //             },
    //         });

    //         // Handle API response
    //         if (response?.status === 1) {
    //             message.success(response.message);

    //             // setDrawerOpen(false)
    //             form.resetFields();

    //         }
    //     } catch (error: any) {
    //         message.error(error);
    //     }
    // };



    return (
        <Form form={form} layout="vertical" >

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

                <Form.Item label="Rate" name="rate" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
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


                {/* <Form.Item label="Status" name="status">
                    <Select>
                        <Option value="active">Active</Option>
                        <Option value="inactive">Inactive</Option>
                    </Select>
                </Form.Item> */}

                <Form.Item label="Ad Code" name="adCode" className="col-span-2" rules={[{ required: true }]}>
                    <Input.TextArea rows={5} />
                </Form.Item>

            </div>





            <Form.Item>
                <button type="button" className="btn"
                // onClick={handleSave}
                >
                    Save
                </button>
            </Form.Item>
        </Form >
    );
}

