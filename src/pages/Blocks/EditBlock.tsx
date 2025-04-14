import { SetStateAction, useEffect, useState } from "react";
import {
  Input,
  Switch,
  // Select,
  Form,
  notification,
  Checkbox,
  message,
} from "antd";
import {
  UserOutlined,
  // ShareAltOutlined,
  DatabaseOutlined,
  // TabletOutlined,
} from "@ant-design/icons";
// import ReactQuill from "react-quill";
import { ApiResult } from "../../utils/api-common";
import featuredFetch from "../../utils/featured-fetch";
import TextArea from "antd/es/input/TextArea";
import React from "react";
interface Category {
  ID: number;
  name: string;
  nameLng: string;
  slug: string;
  status: number;
}

interface AddUserProps {
  setOpen: (open: boolean) => void;
  Index: any;
  Editdata: any;
  open: any;
  form: any;
}
const EditBlock: React.FC<AddUserProps> = ({
  Editdata,
  Index,
  setOpen,
  open,
  form,
}) => {
  // const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [editInfo] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [storyTypes, setStory] = useState<Category[]>([]);
  console.log("shashi", storyTypes);
  const [templete, setTemplete] = useState<Category[]>([]);
  console.log(templete);
  // const [loading, setLoading] = useState(true);
  const steps = [
    { title: "Basic Info", icon: <UserOutlined /> },
    { title: "Data Source", icon: <DatabaseOutlined /> },
    // { title: "Template & Preview", icon: <TabletOutlined /> },
  ];
  // const Count = [
  //   1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  //   22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  //   41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
  // ];

  // useEffect(() => {
  //   if (open) {
  //     form.resetFields();
  //   }
  // }, [open, form]);

  // useEffect(() => {
  //   fetchData("master-data/list/categories", setCategories);
  //   fetchData("master-data/list/story-type", setStory);
  //   fetchTemp();
  // }, []);

  useEffect(() => {
    setCurrentStep(0);
  }, [Editdata.uniqueId]);

  useEffect(() => {
    fetchData(
      "master-data/list/categories?page=1&recPerPage=2000",
      setCategories
    );
    fetchData("master-data/list/story-type?page=1&recPerPage=2000", setStory);
    fetchTemp();
  }, [Editdata.uniqueId]);

  useEffect(() => {
    if (open) fetchDetails();
  }, [Editdata.uniqueId, open]);

  const fetchDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `block/details-list?blockId=${Editdata.uniqueId}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (
        response &&
        response.status === 1 &&
        Array.isArray(response.payload) &&
        response.payload.length > 0
      ) {
        const Editdata = response.payload[0];
        if (Editdata) {
          try {
            // Parse categories from JSON string

            const parsedCategories = Editdata.categories
              ? JSON.parse(Editdata.categories).map(
                  (cat: any) => cat.termTypeId
                )
              : [];

            const parsedStoryType = Editdata.storyType
              ? Editdata.storyType.split(",").map(Number)
              : [];

            form.setFieldsValue({
              blockNameHindi: Editdata.blockName || "",
              blockNameEnglish: Editdata.blockNameLng || "",
              description: Editdata.description || "",
              codeText: Editdata.codeText || "",
              linkUrl: Editdata.linkURL || "",
              visibility: Editdata.visibility,
              status: Editdata.status,
              storyType: parsedStoryType,
              categories: parsedCategories,
              template: Editdata.templateId || undefined,
              contentCount: Editdata.contentCount || undefined,
              displayLogic: Editdata.displayLogic || undefined,
              paged: Editdata.isPaged || undefined,
            });

            // setEditInfo(Editdata);
          } catch (error) {
            console.error("Error parsing Editdata:", error);
          }
        }
      } else {
        console.error("Failed to fetch Roles details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching Roles details:", error);
    }
  };

  const handleStepChange = async (index: number) => {
    // Only allow moving forward if current step is valid
    if (index > currentStep) {
      try {
        // Validate fields of current step before allowing to proceed
        await form.validateFields(getFieldsToValidate(currentStep));

        // Save current step data
        const allValues = form.getFieldsValue();
        setFormData((prevData) => ({
          ...prevData,
          ...getStepData(allValues),
        }));

        setCurrentStep(index);
      } catch (error) {
        console.error("Validation failed:", error);
        message.error("Please complete all required fields before proceeding.");
      }
    } else {
      // Allow moving backward without validation
      setCurrentStep(index);
    }
  };

  // Helper function to get fields that need validation for each step
  const getFieldsToValidate = (step: number) => {
    switch (step) {
      case 0:
        return ["blockNameHindi", "blockNameEnglish", "description"];
      case 1:
        return ["storyType", "categories"];
      default:
        return [];
    }
  };

  const fetchData = async (
    endpoint: string,
    setData: {
      (value: SetStateAction<Category[]>): void;
      (value: SetStateAction<Category[]>): void;
      (arg0: Category[]): void;
    }
  ) => {
    // setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<{ data: Category[] }>>({
        input: endpoint,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      if (response?.status === 1 && response.payload.data) {
        setData(response.payload.data);
      } else {
        notification.error({
          message: `Failed to fetch data from ${endpoint}`,
          placement: "top",
        });
      }
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
      notification.error({
        message: `An error occurred while fetching data from ${endpoint}`,
        placement: "top",
      });
    } finally {
      // setLoading(false);
    }
  };

  const fetchTemp = async () => {
    try {
      const response = await featuredFetch<ApiResult<{
        data: Category[];
      }> | null>({
        input: "templates/list",
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1) {
        setTemplete(response.payload.data);
      } else {
        console.error("Failed to fetch pages or invalid status");
      }
    } catch (error) {
      console.error("Error fetching pages:", error);
    }
  };
  const [formData, setFormData] = useState({
    personalDetails: {},
    dataSource: {},
    // template: {},
  });

  const getStepData = (values: any) => {
    let data: any = {};

    if (currentStep === 0 || currentStep === undefined) {
      data.personalDetails = {
        blockName:
          values.blockNameHindi ||
          editInfo?.personalDetails?.blockNameHindi ||
          "",
        blockNameLng:
          values.blockNameEnglish ||
          editInfo?.personalDetails?.blockNameEnglish ||
          "",
        description:
          values.description || editInfo?.personalDetails?.description || "",
        codeText: values.codeText || editInfo?.personalDetails?.codeText || "",
        linkURL: values.linkUrl || editInfo?.personalDetails?.linkUrl || "",
        visibility:
          values.visibility !== undefined
            ? values.visibility
            : editInfo?.personalDetails?.visibility || 0,
        status: values.status ? 1 : 0,
        isForSideBar: 0,
        blockType: 1,
      };
    }

    if (currentStep === 1 || currentStep === undefined) {
      data.dataSource = {
        storyType: values.storyType || editInfo?.dataSource?.storyType || [],
        categories: values.categories || editInfo?.dataSource?.categories || [],
      };
    }

    //     ...(currentStep === 2 && {
    //   template: {
    //     templateId: values.template || editInfo?.template?.templateType || "",
    //     contentCount:
    //       values.contentCount || editInfo?.template?.contentCount || "",
    //     displayLogic:
    //       values.displayLogic || editInfo?.template?.displayLogic || 0,
    //     isPaged: values.paged || editInfo?.template?.paged || 0,
    //   },
    // }),

    return data;
  };

  const handleNext = async () => {
    try {
      // Validate only the fields from the current step
      await form.validateFields(getFieldsToValidate(currentStep));

      // Get all form values, including optional fields
      const allValues = form.getFieldsValue();

      // Update formData with all values from current step
      setFormData((prevData) => ({
        ...prevData,
        ...getStepData(allValues),
      }));

      setCurrentStep((prev) => prev + 1);
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const handleSave = async () => {
    try {
      // Validate required fields for current step
      await form.validateFields(getFieldsToValidate(currentStep));

      // Get all form values
      const allValues = form.getFieldsValue();

      // Prepare final data with all values from all steps
      const finalStepData = getStepData(allValues);
      const finalData = {
        ...formData,
        ...finalStepData,
      };

      const response = await featuredFetch<ApiResult>({
        input: `block/update?uniqueId=${Editdata.uniqueId}`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify(finalData),
        },
      });

      if (response?.status === 1) {
        message.success("Block Update successfully!");
        setCurrentStep(0);
        setOpen(false);
        Index();
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      console.log("error", error);
      if (typeof error === "string") {
        error
          .split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      } else {
        message.error("An error occurred while saving", 2);
      }
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <div className="w-1/4 p-4 border-r bg-white">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col w-full">
              {/* Step Item */}
              <div
                className={`flex items-center gap-4 group px-4 py-2 transition-all duration-300 cursor-pointer ${
                  currentStep === index
                    ? "bg-[#FCE9E6] !text-red-500"
                    : "text-gray-600 hover:bg-[#FCE9E6]"
                }`}
                onClick={() => handleStepChange(index)}
              >
                {/* Step Icon */}
                <div
                  className={`flex items-center justify-center rounded-full ${
                    currentStep === index
                      ? "text-red-500"
                      : "text-gray-700 group-hover:text-red-500"
                  }`}
                >
                  {step.icon}
                </div>

                {/* Step Title */}
                <div>
                  <p
                    className={`font-semibold ${
                      currentStep === index
                        ? "text-red-500"
                        : "text-gray-700 group-hover:text-red-500"
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
              {index !== steps.length - 1 && (
                <div className="w-full h-[0.5px] my-1 bg-gradient-to-r from-white via-indigo-200 to-white"></div>
              )}
            </div>
          ))}
        </div>

        <div className="w-3/4 p-6 bg-white">
          <Form form={form} layout="vertical">
            {currentStep === 0 && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Form.Item
                    label="Block Name (Hindi)"
                    className="font-semibold"
                    name="blockNameHindi"
                    rules={[
                      { required: true, message: "Please enter block name" },
                    ]}
                  >
                    <Input
                      placeholder="Enter block name"
                      className="font-normal"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Block Name (English)"
                    name="blockNameEnglish"
                    className="font-semibold"
                    rules={[
                      { required: true, message: "Please enter block name" },
                    ]}
                  >
                    <Input
                      placeholder="Enter block name"
                      className="font-normal"
                    />
                  </Form.Item>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Form.Item
                    label="Description"
                    name="description"
                    className="font-semibold"
                    rules={[
                      { required: true, message: "Please Enter Description" },
                    ]}
                  >
                    <TextArea
                      placeholder="Enter code here (Optional)"
                      autoSize={{ minRows: 6 }}
                      className="font-normal"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Code Text (Ad Code)"
                    name="codeText"
                    className="font-semibold"
                  >
                    <TextArea
                      placeholder="Enter code here (Optional)"
                      autoSize={{ minRows: 6 }}
                      className="font-normal"
                    />
                  </Form.Item>
                </div>

                {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Form.Item
                    label="Link URL"
                    name="linkUrl"
                    className="font-semibold"
                  >
                    <Input
                      placeholder="Enter link URL"
                      className="font-normal"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Visibility"
                    name="visibility"
                    className="font-semibold"
                    // initialValue={1}
                  >
                    <Select placeholder="Select">
                      <Select.Option value={1}>Visible</Select.Option>
                      <Select.Option value={0}>Hidden</Select.Option>
                    </Select>
                  </Form.Item>
                </div> */}

                <Form.Item
                  name="status"
                  label="Status"
                  className="font-semibold text-grey-500"
                  valuePropName="checked"
                  initialValue={true}
                >
                  <Switch defaultChecked />
                </Form.Item>
              </div>
            )}

            {currentStep === 1 && (
              // <div className="space-y-6">
              //   {/* Story Type Selection */}
              //   <Form.Item
              //     label="Story Type"
              //     name="storyType"
              //     className="font-semibold"
              //     rules={[
              //       {
              //         required: true,
              //         message: "Please select at least one story type",
              //       },
              //     ]}
              //   >
              //     <Checkbox.Group>
              //       <div className="flex flex-wrap gap-6">
              //         {storyTypes.map((type) => (
              //           <Checkbox key={type.ID} value={type.ID}>
              //             {type.name}
              //           </Checkbox>
              //         ))}
              //       </div>
              //     </Checkbox.Group>
              //   </Form.Item>

              //   {/* Categories Selection */}
              //   <Form.Item
              //     label="Categories"
              //     name="categories"
              //     className="font-semibold"
              //     rules={[
              //       {
              //         required: true,
              //         message: "Please select at least one category",
              //       },
              //     ]}
              //   >
              //     <Checkbox.Group>
              //       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              //         {categories.map((category) => (
              //           <Checkbox key={category.ID} value={category.ID}>
              //             <div className="space-y-1">
              //               <div className="font-medium">
              //                 {category.nameLng}
              //               </div>
              //               {category.nameLng && (
              //                 <div className="text-gray-500 text-sm">
              //                   {category.name.replace(/<br>/g, "")}
              //                 </div>
              //               )}
              //             </div>
              //           </Checkbox>
              //         ))}
              //       </div>
              //     </Checkbox.Group>
              //   </Form.Item>
              // </div>
              <div className="space-y-6">
                {/* Story Type Selection */}
                <Form.Item
                  label="Story Type"
                  name="storyType"
                  className="font-semibold"
                  rules={[
                    {
                      required: true,
                      message: "Please select at least one story type",
                    },
                  ]}
                >
                  <Checkbox.Group>
                    <div className="flex flex-wrap gap-8">
                      {/* {storyTypes.map((type) => (
                        <div
                          key={type.ID}
                          className="flex items-center w-full md:w-1/5"
                        >
                          <Checkbox
                            className="font-medium text-gray-500"
                            value={type.ID}
                          >
                            {type.name}
                          </Checkbox>
                        </div>
                      ))} */}

                      {storyTypes.map((type:any) => {
                      
                        const code = parseInt(JSON.parse(type.description).code,10)

                        return (
                          <div
                            key={type.ID}
                            className="flex items-center w-full md:w-1/5"
                          >
                            <Checkbox
                              className="font-medium text-gray-500"
                              value={code}
                            >
                              {type.name}
                            </Checkbox>
                          </div>
                        );
                      })}
                    </div>
                  </Checkbox.Group>
                </Form.Item>

                {/* Categories Selection */}
                <Form.Item
                  label="Categories"
                  name="categories"
                  className="font-semibold"
                  rules={[
                    {
                      required: true,
                      message: "Please select at least one category",
                    },
                  ]}
                >
                  {/* <Checkbox.Group>
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    {categories.map((category) => (
                                      <Checkbox key={category.ID} value={category.ID}>
                                        <div className="space-y-1">
                                          <div className="font-medium">
                                            {category.nameLng}
                                          </div>
                                          {category.nameLng && (
                                            <div className="text-gray-500 text-[13px]">
                                              {category.name.replace(/<br>/g, "")}
                                            </div>
                                          )}
                                        </div>
                                      </Checkbox>
                                    ))}
                                  </div>
                                </Checkbox.Group> */}
                  <Checkbox.Group>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {categories.map((category) => (
                        <div
                          key={category.ID}
                          className="flex items-center gap-2"
                        >
                          {/* Checkbox Before Name */}
                          <Checkbox value={category.ID} className="mb-5" />
                          <div className="space-y-0">
                            <div className="font-medium text-[15px] text-gray-500">
                              {category.nameLng}
                            </div>
                            {category.nameLng && (
                              <div className="text-gray-500 text-[12px]">
                                {category.name.replace(/<br>/g, "")}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Checkbox.Group>
                </Form.Item>
              </div>
            )}

            {/* {currentStep === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Form.Item
                    label="Template"
                    name="template"
                    className="font-semibold"
                  >
                    <Select placeholder="Select a template">
                      {templete.map((temp) => (
                        <Select.Option key={temp.ID} value={temp.ID}>
                          {temp.name} ({temp.nameLng})
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item
                    label="Content Count"
                    name="contentCount"
                    className="font-semibold"
                  >
                    <Select placeholder="Select count">
                      {Count.map((count) => (
                        <Select.Option key={count} value={count}>
                          {count}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Form.Item
                    label="Display Logic"
                    name="displayLogic"
                    className="font-semibold"
                  >
                    <Select placeholder="Manual">
                      <Select.Option value={0}>Manual</Select.Option>
                      <Select.Option value={1}>Automatic</Select.Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    label="Paged"
                    name="paged"
                    // className="font-semibold"
                  >
                    <Select placeholder="Yes">
                      <Select.Option value={1}>Yes</Select.Option>
                      <Select.Option value={0}>No</Select.Option>
                    </Select>
                  </Form.Item>
                </div>
              </div>
            )}  */}

            <div className="flex gap-4 mt-6">
              {currentStep > 0 && (
                <button
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  Previous
                </button>
              )}

              {currentStep < steps.length - 1 ? (
                <button
                  className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 w-20"
                  type="button"
                  onClick={handleNext}
                >
                  Next
                </button>
              ) : (
                <button
                  className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 w-20
                  "
                  type="button"
                  onClick={handleSave}
                >
                  Save
                </button>
              )}
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default EditBlock;

// import { SetStateAction, useEffect, useState } from "react";
// import {
//   Input,
//   Switch,
//   Select,
//   Form,
//   Steps,
//   notification,
//   Checkbox,
//   message,
// } from "antd";
// import {
//   UserOutlined,
//   ShareAltOutlined,
//   // TabletOutlined,
// } from "@ant-design/icons";
// import ReactQuill from "react-quill";
// import { ApiResult } from "../../utils/api-common";
// import featuredFetch from "../../utils/featured-fetch";
// import TextArea from "antd/es/input/TextArea";
// interface Category {
//   ID: number;
//   name: string;
//   nameLng: string;
//   slug: string;
//   status: number;
// }
// interface AddUserProps {
//   setOpen: (open: boolean) => void;
//   Editdata: any;
//   Index: any;
// }
// const EditBlock: React.FC<AddUserProps> = ({ Editdata, Index, setOpen }) => {
//   console.log("Editdata", Editdata);
//   const [form] = Form.useForm();
//   const [currentStep, setCurrentStep] = useState(0);
//   const [editInfo, setEditInfo] = useState<any>(null);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [storyTypes, setStory] = useState<Category[]>([]);
//   const [templete, setTemplete] = useState<Category[]>([]);
//   console.log(templete)
//   // const [loading, setLoading] = useState(true);
//   const steps = [
//     { title: "Basic Info", icon: <UserOutlined /> },
//     { title: "Data Source", icon: <ShareAltOutlined /> },
//     // { title: "Template & Preview", icon: <TabletOutlined /> },
//   ];
//   // const Count = [
//   //   1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
//   //   22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
//   //   41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
//   // ];

//   useEffect(() => {
//     fetchData("master-data/list/categories", setCategories);
//     fetchData("master-data/list/story-type", setStory);
//     fetchTemp();
//   }, [Editdata.uniqueId]);

//     useEffect(()=>{
//     fetchDetails()
//   }, [Editdata.uniqueId])

//   const fetchDetails = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: `block/details-list?blockId=${Editdata.uniqueId}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       console.log("dfghj",response)
//       if (response && response.status === 1 && Array.isArray(response.payload) && response.payload.length > 0) {
//         const Editdata = response.payload[0];
//         if (Editdata) {
//           try {
//             // Parse categories from JSON string
//             const parsedCategories = Editdata.categories
//               ? JSON.parse(Editdata.categories).map((cat: any) => cat.termTypeId)
//               : [];
//             const parsedStoryType = Editdata.storyType
//               ? Editdata.storyType.split(",").map(Number)
//               : [];

//             form.setFieldsValue({
//               blockNameHindi: Editdata.blockName || "",
//               blockNameEnglish: Editdata.blockNameLng || "",
//               description: Editdata.description || "",
//               codeText: Editdata.codeText || "",
//               linkUrl: Editdata.linkURL || "",
//               visibility: Editdata.visibility,
//               status: Editdata.status,
//               storyType: parsedStoryType,
//               categories: parsedCategories,
//               template: Editdata.templateId || undefined,
//               contentCount: Editdata.contentCount || undefined,
//               displayLogic: Editdata.displayLogic || undefined,
//               paged: Editdata.isPaged || undefined,
//             });

//             setEditInfo(Editdata);
//           } catch (error) {
//             console.error("Error parsing Editdata:", error);
//           }
//         }
//       } else {
//         console.error("Failed to fetch Roles details or invalid status");
//       }
//     } catch (error) {
//       console.error("Error fetching Roles details:", error);
//     }}

//   const fetchData = async (
//     endpoint: string,
//     setData: {
//       (value: SetStateAction<Category[]>): void;
//       (value: SetStateAction<Category[]>): void;
//       (arg0: Category[]): void;
//     }
//   ) => {
//     // setLoading(true);
//     try {
//       const response = await featuredFetch<ApiResult<{ data: Category[] }>>({
//         input: endpoint,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response?.status === 1 && response.payload.data) {
//         setData(response.payload.data);
//       } else {
//         notification.error({
//           message: `Failed to fetch data from ${endpoint}`,
//           placement: "top",
//         });
//       }
//     } catch (error) {
//       console.error(`Error fetching data from ${endpoint}:`, error);
//       notification.error({
//         message: `An error occurred while fetching data from ${endpoint}`,
//         placement: "top",
//       });
//     } finally {
//       // setLoading(false);
//     }
//   };

//   const fetchTemp = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<{
//         data: Category[];
//       }> | null>({
//         input: "templates/list",
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setTemplete(response.payload.data);
//       } else {
//         console.error("Failed to fetch pages or invalid status");
//       }
//     } catch (error) {
//       console.error("Error fetching pages:", error);
//     }
//   };
//   const [formData, setFormData] = useState({
//     personalDetails: {},
//     dataSource: {},
//     template: {},
//   });
//   console.log("formData", formData);

//   const getStepData = (values: any) => ({
//     ...(currentStep === 0 && {
//       personalDetails: {
//         blockName:
//           values.blockNameHindi ||
//           editInfo?.personalDetails?.blockNameHindi ||
//           "",
//         blockNameLng:
//           values.blockNameEnglish ||
//           editInfo?.personalDetails?.blockNameEnglish ||
//           "",
//         description:
//           values.description || editInfo?.personalDetails?.description || "",
//         codeText: values.codeText || editInfo?.personalDetails?.codeText || "",
//         linkURL: values.linkUrl || editInfo?.personalDetails?.linkUrl || "",
//         visibility:
//           values.visibility || editInfo?.personalDetails?.visibility || 0,
//         status: values.status ? 1 : 0 || editInfo?.personalDetails?.status || 0,
//         isForSideBar: 0,
//         blockType: 1,
//       },
//     }),
//     ...(currentStep === 1 && {
//       dataSource: {
//         storyType: values.storyType || editInfo?.dataSource?.storyType || [],

//         categories: values.categories || editInfo?.dataSource?.categories || [],
//       },
//     }),
//     // ...(currentStep === 2 && {
//     //   template: {
//     //     templateId: values.template || editInfo?.template?.templateType || "",
//     //     contentCount:
//     //       values.contentCount || editInfo?.template?.contentCount || "",
//     //     displayLogic:
//     //       values.displayLogic || editInfo?.template?.displayLogic || 0,
//     //     isPaged: values.paged || editInfo?.template?.paged || 0,
//     //   },
//     // }),
//   });

//   const handleNext = async () => {
//     try {
//       const values = await form.validateFields();
//       setFormData((prevData) => ({
//         ...prevData,
//         ...getStepData(values),
//       }));
//       setCurrentStep((prev) => prev + 1);
//     } catch (error) {
//       console.error("Validation failed:", error);
//     }
//   };

//   const handleSave = async () => {
//     try {
//       const values = await form.validateFields();
//       const finalData = {
//         ...formData,
//         ...getStepData(values),
//       };

//       const response = await featuredFetch<ApiResult>({
//         input: `block/update?uniqueId=${Editdata.uniqueId}`,
//         init: {
//           method: "PUT",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//           body: JSON.stringify(finalData),
//         },
//       });

//       if (response?.status === 1) {
//         message.success("Block update successfully!");
//         setOpen(false);
//         Index();
//       } else {
//         message.error(response?.message || "Failed to update user");
//       }
//     }catch (error: any) {
//       console.log("error", error)
//           error
//             ?.split(",")
//             .map((e: string) => e.trim())
//             .forEach((err: string) => message.error(err));
//             console.log(error)

//         }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="flex">
//         <div className="w-1/4 p-4 border-r bg-white">
//           <Steps
//             direction="vertical"
//             current={currentStep}
//             onChange={setCurrentStep}
//           >
//             {steps.map((step, index) => (
//               <Steps.Step key={index} title={step.title} icon={step.icon} />
//             ))}
//           </Steps>
//         </div>

//         <div className="w-3/4 p-6 bg-white">
//           <Form form={form} layout="vertical">
//             {currentStep === 0 && (
//               <div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <Form.Item
//                     label="Block Name (Hindi)"
//                     className="font-semibold"
//                     name="blockNameHindi"
//                     rules={[
//                       { required: true, message: "Please enter block name" },
//                     ]}
//                   >
//                     <Input
//                       placeholder="Enter block name"
//                       className="font-normal"
//                     />
//                   </Form.Item>

//                   <Form.Item
//                     label="Block Name (English)"
//                     name="blockNameEnglish"
//                     className="font-semibold"
//                     rules={[
//                       { required: true, message: "Please enter block name" },
//                     ]}
//                   >
//                     <Input
//                       placeholder="Enter block name"
//                       className="font-normal"
//                     />
//                   </Form.Item>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                   <Form.Item
//                     label="Description"
//                     name="description"
//                     className="font-semibold text-gray-700"
//                     rules={[
//                       { required: true, message: "Please Enter Description" },
//                     ]}
//                   >
//                     <ReactQuill
//                       theme="snow"
//                       style={{ height: "100px", marginBottom: "45px" }}
//                       placeholder="Enter Details..."
//                       className="font-normal"
//                     />
//                   </Form.Item>

//                   <Form.Item
//                     label="Code Text (Ad Code)"
//                     name="codeText"
//                     className="font-semibold"
//                   >
//                     <TextArea
//                       placeholder="Enter code here (Optional)"
//                       autoSize={{ minRows: 6 }}
//                       className="font-normal"
//                     />
//                   </Form.Item>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <Form.Item
//                     label="Link URL"
//                     name="linkUrl"
//                     className="font-semibold"
//                   >
//                     <Input
//                       placeholder="Enter link URL"
//                       className="font-normal"
//                     />
//                   </Form.Item>

//                   <Form.Item
//                     label="Visibility"
//                     name="visibility"
//                     className="font-semibold"
//                   >
//                     <Select placeholder="Visible">
//                       <Select.Option value={1}>Visible</Select.Option>
//                       <Select.Option value={0}>Hidden</Select.Option>
//                     </Select>
//                   </Form.Item>
//                 </div>

//                 <Form.Item
//                   name="status"
//                   label="Status"
//                   className="font-semibold text-grey-500"
//                   valuePropName="checked"
//                 >
//                   <Switch />
//                 </Form.Item>
//               </div>
//             )}

//             {currentStep === 1 && (
//               <div className="space-y-6">
//                 {/* Story Type Selection */}
//                 <Form.Item
//                   label="Story Type"
//                   name="storyType"
//                   className="font-semibold"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please select at least one story type",
//                     },
//                   ]}
//                 >
//                   <Checkbox.Group>
//                     <div className="flex flex-wrap gap-6">
//                       {storyTypes.map((type) => (
//                         <Checkbox key={type.ID} value={type.ID}>
//                           {type.name}
//                         </Checkbox>
//                       ))}
//                     </div>
//                   </Checkbox.Group>
//                 </Form.Item>

//                 {/* Categories Selection */}
//                 <Form.Item
//                   label="Categories"
//                   name="categories"
//                   className="font-semibold"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please select at least one category",
//                     },
//                   ]}
//                 >
//                   <Checkbox.Group>
//                     <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                       {categories.map((category) => (
//                         <Checkbox key={category.ID} value={category.ID}>
//                           <div className="space-y-1">
//                             <div className="font-medium">
//                               {category.nameLng}
//                             </div>
//                             {category.nameLng && (
//                               <div className="text-gray-500 text-sm">
//                                 {category.name.replace(/<br>/g, "")}
//                               </div>
//                             )}
//                           </div>
//                         </Checkbox>
//                       ))}
//                     </div>
//                   </Checkbox.Group>
//                 </Form.Item>
//               </div>
//             )}
// {/*
//             {currentStep === 2 && (
//               <div className="space-y-6">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <Form.Item
//                     label="Template"
//                     name="template"
//                     className="font-semibold"
//                   >
//                     <Select placeholder="Select a template">
//                       {templete.map((temp) => (
//                         <Select.Option key={temp.ID} value={temp.ID}>
//                           {temp.name} ({temp.nameLng})
//                         </Select.Option>
//                       ))}
//                     </Select>
//                   </Form.Item>

//                   <Form.Item
//                     label="Content Count"
//                     name="contentCount"
//                     className="font-semibold"
//                   >
//                     <Select placeholder="Select count">
//                       {Count.map((count) => (
//                         <Select.Option key={count} value={count}>
//                           {count}
//                         </Select.Option>
//                       ))}
//                     </Select>
//                   </Form.Item>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <Form.Item
//                     label="Display Logic"
//                     name="displayLogic"
//                     className="font-semibold"
//                   >
//                     <Select placeholder="Manual">
//                       <Select.Option value={0}>Manual</Select.Option>
//                       <Select.Option value={1}>Automatic</Select.Option>
//                     </Select>
//                   </Form.Item>

//                   <Form.Item
//                     label="Paged"
//                     name="paged"
//                     // className="font-semibold"
//                   >
//                     <Select placeholder="Yes">
//                       <Select.Option value={1}>Yes</Select.Option>
//                       <Select.Option value={0}>No</Select.Option>
//                     </Select>
//                   </Form.Item>
//                 </div>
//               </div>
//             )} */}

//             <div className="flex gap-4 mt-6">
//               {currentStep > 0 && (
//                 <button
//                   className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
//                   type="button"
//                   onClick={() => setCurrentStep(currentStep - 1)}
//                 >
//                   Previous
//                 </button>
//               )}

//               {currentStep < steps.length - 1 ? (
//                 <button
//                   className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
//                   type="button"
//                   onClick={handleNext}
//                 >
//                   Next
//                 </button>
//               ) : (
//                 <button
//                   className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
//                   type="button"
//                   onClick={handleSave}
//                 >
//                   Save
//                 </button>
//               )}
//             </div>
//           </Form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditBlock;
