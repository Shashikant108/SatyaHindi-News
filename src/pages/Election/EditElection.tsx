


// import { Form, Select, Input, notification } from 'antd';
// import { useEffect, useState } from 'react';
// import { createQueryString } from '../../utils/helpers';
// import featuredFetch from '../../utils/featured-fetch';
// import { ApiResult } from '../../utils/api-common';

// interface EditElectionProps {
//     setIsDrawerOpen: (open: boolean) => void;  // Function to control drawer state
//     fetchElections: () => void;  // Function to fetch elections
//     electionData: any
// }

// export default function EditElection({ setIsDrawerOpen, fetchElections, electionData }: EditElectionProps) {
//     const [electionTypes, setElectionTypes] = useState<{ electionID: number; elctionName: string; }[]>([]);
//     const [states, setStates] = useState<{ statesID: number; statesName: string; }[]>([]);
//     const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);

//     const [form] = Form.useForm();

//     // console.log(electionData.ID, "sdyufcjuhdnujhb")


//     const handleFinish = (values: any) => {
//         console.log("Form Submitted: ", values);
//     };


//     const fetchStates = async () => {
//         try {
//             const query = createQueryString({
//                 page: 1,
//                 recPerPage: 500,
//                 // q: search,
//                 orderBy: "asc",
//             });

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `master-data/list/indian-states?${query}`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });



//             if (response && response.status === 1 && response.payload) {
//                 const fetchStatesData = response.payload.data.map((states: any) => ({
//                     statesID: states.ID,
//                     statesName: states.name,
//                 }));

//                 setStates(fetchStatesData)
//             } else {
//                 console.error("Failed to fetch statesdata.");
//             }
//         } catch (error) {
//             console.error("Error fetching statesdata:", error);
//         }
//     };

//     const fetchElectionTypes = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/types`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             // console.log(response, "eletion type")

//             if (response && response.status === 1 && response.payload) {
//                 const fetchElectionData = response.payload.map((elction: any) => ({
//                     electionID: elction.key,
//                     elctionName: elction.label,
//                 }));

//                 setElectionTypes(fetchElectionData)
//             } else {
//                 console.error("Failed to fetch electiontypes.");
//             }
//         } catch (error) {
//             console.error("Error fetching electiontypes:", error);
//         }
//     };

//     const fetchStatus = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/status`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             // console.log(response, "statusaadfgcb")

//             if (response && response.status === 1 && response.payload) {
//                 const fetchStatusData = response.payload.map((status: any) => ({
//                     statusID: status.key,
//                     statusName: status.label,
//                 }));

//                 setStatus(fetchStatusData)
//             } else {
//                 console.error("Failed to fetch status.");
//             }
//         } catch (error) {
//             console.error("Error fetching status:", error);
//         }
//     };



//     const fetchElectionDetails = async (electionId: number) => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/${electionId}/details`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             if (response && response.status === 1) {
//                 const data = response.payload;
//                 console.log("✅ Fetched Election Data:", data);
//                 form.setFieldsValue({
//                     electionNameHindi: data.titleLng,
//                     electionNameEnglish: data.title,
//                     electionType: data.electionType,
//                     year: data.year,
//                     totalSeats: data.seats.totalSeats,
//                     majorityMark: data.seats.majoritySeats,
//                     state: data.state.name,
//                     status: data.status,
//                 });
//             } else {
//                 notification.error({ message: "Failed to fetch election data." });
//             }
//         } catch (error) {
//             console.error("❌ Error fetching election data:", error);
//             notification.error({ message: "An error occurred while fetching election data." });
//         }
//     };



//     useEffect(() => {
//         fetchElectionTypes();
//         fetchStates();
//         fetchStatus();
//         if (electionData?.ID) {
//             fetchElectionDetails(electionData.ID);
//         }
//     }, [electionData]);


//     return (
//         <div>
//             <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold"
//             >Edit Election</h2>

//             <Form form={form} layout="vertical" onFinish={handleFinish} className="space-y-4">
//                 {/* First row with Election Name in Hindi and English */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <Form.Item
//                         name="electionNameHindi"
//                         label="Name (In Hindi)"
//                         rules={[{ required: true, message: "Please enter election name in Hindi" }]}
//                     >
//                         <Input placeholder="Election name in Hindi" className="w-full" />
//                     </Form.Item>

//                     <Form.Item
//                         name="electionNameEnglish"
//                         label="Name (In English)"
//                         rules={[{ required: true, message: "Please enter election name in English" }]}
//                     >
//                         <Input placeholder="Election name in English" className="w-full" />
//                     </Form.Item>
//                 </div>

//                 {/* Second row with Election Type, Year, Total Seats, and Majority Mark */}
//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

//                     <Form.Item
//                         label="  Election Type"
//                         name="electionType"
//                         rules={[{ required: true, message: "Please select election type" }]}
//                     >
//                         <Select placeholder="Select election type">
//                             {electionTypes.map((election) => (
//                                 <Select.Option key={election.electionID} value={election.electionID}>
//                                     {election.elctionName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                     <Form.Item
//                         name="year"
//                         label="Year"
//                         rules={[{ required: true, message: "Please select a year" }]}
//                     >
//                         <Select placeholder="Select Year" className="w-full">
//                             {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, index) => 2000 + index).map((year) => (
//                                 <Select.Option key={year} value={year}>
//                                     {year}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                     <Form.Item
//                         name="totalSeats"
//                         label="Total Seats"
//                         rules={[{ required: true, message: "Please enter total seats" }]}
//                     >
//                         <Input placeholder="Number of seats" type="number" className="w-full" />
//                     </Form.Item>

//                     <Form.Item
//                         name="majorityMark"
//                         label="Majority Mark"
//                         rules={[{ required: true, message: "Please enter majority mark" }]}
//                     >
//                         <Input placeholder="Seats for majority" type="number" className="w-full" />
//                     </Form.Item>
//                 </div>
//                 {/* Third row with State and Status */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <Form.Item
//                         name="state"
//                         label="State"
//                         rules={[{ required: true, message: "Please select a state" }]}

//                     >
//                         <Select placeholder="Select  State">
//                             {states.map((states) => (
//                                 <Select.Option key={states.statesID} value={states.statesID}>
//                                     {states.statesName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>
//                     <Form.Item
//                         name="status"
//                         label="Status"
//                         rules={[{ required: true, message: "Please select status" }]}
//                     >
//                         <Select placeholder="Select  Status">
//                             {status.map((status) => (
//                                 <Select.Option key={status.statusID} value={status.statusID}>
//                                     {status.statusName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                 </div>
//                 {/* Save Button */}
//                 <Form.Item>
//                     <button type="button" className="btn" >
//                         Save
//                     </button>
//                 </Form.Item>
//             </Form>
//         </div>
//     )
// }



// import { Form, Select, Input, notification } from 'antd';
// import { useEffect, useState } from 'react';
// import { createQueryString } from '../../utils/helpers';
// import featuredFetch from '../../utils/featured-fetch';
// import { ApiResult } from '../../utils/api-common';

// interface EditElectionProps {
//     setIsDrawerOpen: (open: boolean) => void;  // Function to control drawer state
//     fetchElections: () => void;  // Function to fetch elections
//     electionData: any
// }

// export default function EditElection({ setIsDrawerOpen, fetchElections, electionData }: EditElectionProps) {
//     const [electionTypes, setElectionTypes] = useState<{ electionID: number; elctionName: string; }[]>([]);
//     const [states, setStates] = useState<{ statesID: number; statesName: string; }[]>([]);
//     const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);

//     const [form] = Form.useForm();

//     const handleFinish = (values: any) => {
//         console.log("Form Submitted: ", values);
//     };

//     const fetchStates = async () => {
//         try {
//             const query = createQueryString({
//                 page: 1,
//                 recPerPage: 500,
//                 orderBy: "asc",
//             });

//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `master-data/list/indian-states?${query}`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             if (response && response.status === 1 && response.payload) {
//                 const fetchStatesData = response.payload.data.map((states: any) => ({
//                     statesID: states.ID,
//                     statesName: states.name,
//                 }));

//                 setStates(fetchStatesData);
//             } else {
//                 console.error("Failed to fetch states data.");
//             }
//         } catch (error) {
//             console.error("Error fetching states data:", error);
//         }
//     };

//     const fetchElectionTypes = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/types`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             if (response && response.status === 1 && response.payload) {
//                 const fetchElectionData = response.payload.map((elction: any) => ({
//                     electionID: elction.key,
//                     elctionName: elction.label,
//                 }));

//                 setElectionTypes(fetchElectionData);
//             } else {
//                 console.error("Failed to fetch election types.");
//             }
//         } catch (error) {
//             console.error("Error fetching election types:", error);
//         }
//     };

//     const fetchStatus = async () => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/status`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         source: "web-admin",
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                     },
//                 },
//             });

//             if (response && response.status === 1 && response.payload) {
//                 const fetchStatusData = response.payload.map((status: any) => ({
//                     statusID: status.key,
//                     statusName: status.label,
//                 }));

//                 setStatus(fetchStatusData);
//             } else {
//                 console.error("Failed to fetch status.");
//             }
//         } catch (error) {
//             console.error("Error fetching status:", error);
//         }
//     };

//     const fetchElectionDetails = async (electionId: number) => {
//         try {
//             const response = await featuredFetch<ApiResult<any>>({
//                 input: `election/${electionId}/details`,
//                 init: {
//                     method: "GET",
//                     headers: {
//                         "Content-Type": "application/json",
//                         Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//                         source: "web-admin",
//                     },
//                 },
//             });

//             if (response && response.status === 1) {
//                 const data = response.payload;
//                 console.log("✅ Fetched Election Data:", data);
//                 form.setFieldsValue({
//                     electionNameHindi: data.titleLng,
//                     electionNameEnglish: data.title,
//                     electionType: data.electionType,
//                     year: data.year,
//                     totalSeats: data.seats.totalSeats,
//                     majorityMark: data.seats.majoritySeats,
//                     state: data.state.name,
//                     status: data.status,
//                 });
//             } else {
//                 notification.error({ message: "Failed to fetch election data." });
//             }
//         } catch (error) {
//             console.error("❌ Error fetching election data:", error);
//             notification.error({ message: "An error occurred while fetching election data." });
//         }
//     };

//     useEffect(() => {
//         fetchElectionTypes();
//         fetchStates();
//         fetchStatus();

//         // Fetch election data based on ID from localStorage
//         const electionIdFromLocalStorage = localStorage.getItem("electionID");
//         if (electionIdFromLocalStorage) {
//             fetchElectionDetails(Number(electionIdFromLocalStorage));
//         } else if (electionData?.ID) {
//             // Fallback to electionData if no ID in localStorage
//             localStorage.setItem("electionID", electionData.ID);
//             fetchElectionDetails(electionData.ID);
//         }
//     }, [electionData]);


//     // const clearElectionID = () => {
//     //     localStorage.removeItem("electionID");
//     // };

//     // // On drawer close, clear the stored election ID
//     // useEffect(() => {
//     //         clearElectionID(); // Remove election ID when the component is unmounted or drawer is closed

//     // }, []);

//     return (
//         <div>
//             <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold">Edit Election</h2>

//             <Form form={form} layout="vertical" onFinish={handleFinish} className="space-y-4">
//                 {/* First row with Election Name in Hindi and English */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <Form.Item
//                         name="electionNameHindi"
//                         label="Name (In Hindi)"
//                         rules={[{ required: true, message: "Please enter election name in Hindi" }]}
//                     >
//                         <Input placeholder="Election name in Hindi" className="w-full" />
//                     </Form.Item>

//                     <Form.Item
//                         name="electionNameEnglish"
//                         label="Name (In English)"
//                         rules={[{ required: true, message: "Please enter election name in English" }]}
//                     >
//                         <Input placeholder="Election name in English" className="w-full" />
//                     </Form.Item>
//                 </div>

//                 {/* Second row with Election Type, Year, Total Seats, and Majority Mark */}
//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                     <Form.Item
//                         label="Election Type"
//                         name="electionType"
//                         rules={[{ required: true, message: "Please select election type" }]}
//                     >
//                         <Select placeholder="Select election type">
//                             {electionTypes.map((election) => (
//                                 <Select.Option key={election.electionID} value={election.electionID}>
//                                     {election.elctionName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                     <Form.Item
//                         name="year"
//                         label="Year"
//                         rules={[{ required: true, message: "Please select a year" }]}
//                     >
//                         <Select placeholder="Select Year" className="w-full">
//                             {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, index) => 2000 + index).map((year) => (
//                                 <Select.Option key={year} value={year}>
//                                     {year}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                     <Form.Item
//                         name="totalSeats"
//                         label="Total Seats"
//                         rules={[{ required: true, message: "Please enter total seats" }]}
//                     >
//                         <Input placeholder="Number of seats" type="number" className="w-full" />
//                     </Form.Item>

//                     <Form.Item
//                         name="majorityMark"
//                         label="Majority Mark"
//                         rules={[{ required: true, message: "Please enter majority mark" }]}
//                     >
//                         <Input placeholder="Seats for majority" type="number" className="w-full" />
//                     </Form.Item>
//                 </div>
//                 {/* Third row with State and Status */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <Form.Item
//                         name="state"
//                         label="State"
//                         rules={[{ required: true, message: "Please select a state" }]}
//                     >
//                         <Select placeholder="Select State">
//                             {states.map((states) => (
//                                 <Select.Option key={states.statesID} value={states.statesID}>
//                                     {states.statesName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>

//                     <Form.Item
//                         name="status"
//                         label="Status"
//                         rules={[{ required: true, message: "Please select status" }]}
//                     >
//                         <Select placeholder="Select Status">
//                             {status.map((status) => (
//                                 <Select.Option key={status.statusID} value={status.statusID}>
//                                     {status.statusName}
//                                 </Select.Option>
//                             ))}
//                         </Select>
//                     </Form.Item>
//                 </div>
//                 {/* Save Button */}
//                 <Form.Item>
//                     <button type="button" className="btn">
//                         Save
//                     </button>
//                 </Form.Item>
//             </Form>
//         </div>
//     );
// }





import { Form, Select, Input, notification } from 'antd';
import { useEffect, useState } from 'react';
import { createQueryString } from '../../utils/helpers';
import featuredFetch from '../../utils/featured-fetch';
import { ApiResult } from '../../utils/api-common';

interface EditElectionProps {
    setIsDrawerOpen: (open: boolean) => void;  // Function to control drawer state
    fetchElections: () => void;  // Function to fetch elections
    electionData: any
    form: any
}

export default function EditElection({ form, setIsDrawerOpen, fetchElections, electionData }: EditElectionProps) {
    const [electionTypes, setElectionTypes] = useState<{ electionID: number; elctionName: string; }[]>([]);
    const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);
    const [states, setStates] = useState<{ statesID: number; statesName: string; }[]>([]);
    const [stateId, setStateId] = useState<{}[]>([]);
    const [electionTypesId, setElectionTypesId] = useState<{}[]>([]);
    const [statusId, setStatusId] = useState<{}[]>([]);



    const handleFinish = (values: any) => {
        console.log("Form Submitted: ", values);
    };

    const fetchStates = async () => {
        try {
            const query = createQueryString({
                page: 1,
                recPerPage: 500,
                orderBy: "asc",
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `master-data/list/indian-states?${query}`,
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
                const fetchStatesData = response.payload.data.map((states: any) => ({
                    statesID: states.ID,
                    statesName: states.name,
                }));

                setStates(fetchStatesData);
            } else {
                console.error("Failed to fetch states data.");
            }
        } catch (error) {
            console.error("Error fetching states data:", error);
        }
    };

    const fetchElectionTypes = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `election/types`,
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
                const fetchElectionData = response.payload.map((elction: any) => ({
                    electionID: elction.key,
                    elctionName: elction.label,
                }));

                setElectionTypes(fetchElectionData);
            } else {
                console.error("Failed to fetch election types.");
            }
        } catch (error) {
            console.error("Error fetching election types:", error);
        }
    };

    const fetchStatus = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `election/status`,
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
                const fetchStatusData = response.payload.map((status: any) => ({
                    statusID: status.key,
                    statusName: status.label,
                }));

                setStatus(fetchStatusData);
            } else {
                console.error("Failed to fetch status.");
            }
        } catch (error) {
            console.error("Error fetching status:", error);
        }
    };

    const fetchElectionDetails = async (electionId: number) => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `election/${electionId}/details`,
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
                // console.log("✅ Fetched Election Data:", data);
                setStateId(data.state.stateId)
                setElectionTypesId(data.election.typeId)
                setStatusId(data.status.statusId)
                form.setFieldsValue({
                    electionNameHindi: data.titleLng,
                    electionNameEnglish: data.title,
                    electionType: data.election.typeId,
                    year: data.year,
                    totalSeats: data.seats.totalSeats,
                    majorityMark: data.seats.majoritySeats,
                    state: data.state.name,
                    status: data.status.statusId,
                });


            } else {
                notification.error({ message: "Failed to fetch election data." });
            }
        } catch (error) {
            console.error("❌ Error fetching election data:", error);
            notification.error({ message: "An error occurred while fetching election data." });
        }
    };

    useEffect(() => {
        fetchElectionTypes();
        fetchStates();
        fetchStatus();

        // Fetch election data based on ID from localStorage
        const electionIdFromLocalStorage = localStorage.getItem("electionID");
        if (electionIdFromLocalStorage) {
            fetchElectionDetails(Number(electionIdFromLocalStorage));
        } else if (electionData?.ID) {
            // Fallback to electionData if no ID in localStorage
            // localStorage.setItem("electionID", electionData.ID);
            fetchElectionDetails(electionData.ID);
        }
    }, [electionData]);

    const handleSave = async () => {
        try {
            // ✅ Validate form fields
            const values = await form.validateFields();
            // console.log(values, "valuesay123456")

            // ✅ Map form values to correct API structure
            const finalData = {
                title: values.electionNameEnglish,  // ✅ English Name
                titleLng: values.electionNameHindi,  // ✅ Hindi Name
                electionType: electionTypesId ? electionTypesId : values.electionType,  // ✅ Election Type
                year: values.year,  // ✅ Year
                totalSeats: Number(values.totalSeats),  // ✅ Convert to Number
                majoritySeats: Number(values.majorityMark),  // ✅ Convert to Number
                stateId: stateId ? stateId : values.state,  // ✅ State ID instead of Name
                status: statusId ? statusId : values.status,  // ✅ Status
            };

            console.log("✅ Final Data to Save:", finalData)

            // ✅ Ensure authentication token is available
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                notification.error({
                    message: "Missing authentication token. Please log in again.",
                    placement: "top",
                });
                return;
            }

            // ✅ Get election ID
            const electionId = electionData?.ID || localStorage.getItem("electionID");

            if (!electionId) {
                notification.error({ message: "Election ID missing. Cannot update election." });
                return;
            }

            // ✅ Set update URL
            const url = `election/${electionId}/update`;

            // ✅ API call for updating election
            const response = await featuredFetch<ApiResult<any>>({
                input: url,
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify(finalData), // ✅ Sending updated data
                },
            });

            // ✅ Handle API response
            if (response && response.status === 1) {
                notification.success({
                    message: "Election updated successfully.",
                    placement: "top",
                });

                fetchElections(); // ✅ Refresh election list
                setIsDrawerOpen(false); // ✅ Close drawer
            } else {
                console.error("❌ Error response from API:", response);
                notification.error({
                    message: "Failed to update election. Please try again.",
                    description: response?.message || "Unknown error.",
                    placement: "top",
                });
            }
        } catch (error) {
            console.error("❌ Error saving election:", error);
            notification.error({
                message: "An error occurred while updating the election.",
                placement: "top",
            });
        }
    };



    return (
        <div>
            <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold">Edit Election</h2>

            <Form form={form} layout="vertical" onFinish={handleFinish} className="space-y-4">
                {/* First row with Election Name in Hindi and English */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="electionNameHindi"
                        label="Name (In Hindi)"
                        rules={[{ required: true, message: "Please enter election name in Hindi" }]}
                    >
                        <Input placeholder="Election name in Hindi" className="w-full" />
                    </Form.Item>

                    <Form.Item
                        name="electionNameEnglish"
                        label="Name (In English)"
                        rules={[{ required: true, message: "Please enter election name in English" }]}
                    >
                        <Input placeholder="Election name in English" className="w-full" />
                    </Form.Item>
                </div>

                {/* Second row with Election Type, Year, Total Seats, and Majority Mark */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Form.Item
                        label="Election Type"
                        name="electionType"
                        id='electionTypesId'
                        rules={[{ required: true, message: "Please select election type" }]}
                    >
                        <Select placeholder="Select election type"
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input: string, option: any) =>
                                option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {electionTypes.map((election) => (
                                <Select.Option key={election.electionID} value={election.electionID}>
                                    {election.elctionName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="year"
                        label="Year"
                        rules={[{ required: true, message: "Please select a year" }]}
                    >
                        <Select placeholder="Select Year" className="w-full"
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input: string, option: any) =>
                                option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, index) => 2000 + index).map((year) => (
                                <Select.Option key={year} value={year}>
                                    {year}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="totalSeats"
                        label="Total Seats"
                        rules={[{ required: true, message: "Please enter total seats" }]}
                    >
                        <Input placeholder="Number of seats" type="number" className="w-full" />
                    </Form.Item>

                    <Form.Item
                        name="majorityMark"
                        label="Majority Mark"
                        rules={[{ required: true, message: "Please enter majority mark" }]}
                    >
                        <Input placeholder="Seats for majority" type="number" className="w-full" />
                    </Form.Item>
                </div>
                {/* Third row with State and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="state"
                        id='stateId'
                        label="State"
                        rules={[{ required: true, message: "Please select a state" }]}
                    >
                        <Select placeholder="Select State"
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input: string, option: any) =>
                                option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                            }>
                            {states.map((states) => (
                                <Select.Option key={states.statesID} value={states.statesID}>
                                    {states.statesName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Status"
                        id='statusId'
                        rules={[{ required: true, message: "Please select status" }]}
                    >
                        <Select placeholder="Select Status">
                            {status.map((status) => (
                                <Select.Option key={status.statusID} value={status.statusID}>
                                    {status.statusName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </div>
                {/* Save Button */}
                <Form.Item>
                    <button type="button" className="btn" onClick={handleSave}>
                        Save
                    </button>
                </Form.Item>
            </Form>
        </div>
    );
}
