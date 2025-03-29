import React, { useEffect, useState } from "react";
import { Row, Col, message } from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";

interface DetailsProps {
  selectedUser: any;
}

const Details: React.FC<DetailsProps> = ({ selectedUser }) => {
  const [datalist, setDataList] = useState<Record<string, any>>({});

  useEffect(() => {
    if (selectedUser?.id) {
      fetchData();
    }
  }, [selectedUser]);

  const fetchData = async () => {
    try {
      const response: any = await featuredFetch<ApiResult<any>>({
        input: `support/grievance/details/${selectedUser.id}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response.status === 1) {
        const payload = response.payload;
        const personalInfo = payload.personalInformation || {};
        const submissionDetails = payload.submissionDetails || {};
        const quoteLineInfo = submissionDetails.quoteLineInformation || {};
        const additionalDetails = submissionDetails.additionalDetails || {};
        const videoProofDetails = additionalDetails.videoProofDetails || {};

        const data = {
          firstName: personalInfo.firstName || null,
          lastName: personalInfo.lastName || null,
          phoneNumber: personalInfo.phone || null,
          email: personalInfo.email || null,
          fullAddress: personalInfo.address || null,
          state: personalInfo.state || null,
          pinCode: personalInfo.pincode || null,
          publicationDate: submissionDetails.dateOfPublication || null,
          grievanceLink: submissionDetails.submitLink || null,
          grievanceType: quoteLineInfo.quoteLineOption || null,
         
          grievanceSummary: quoteLineInfo.quoteLineText || null,
          weblink: quoteLineInfo.webLink || null,
          quoteLineVideo: quoteLineInfo.quoteLineVideo || null,
          videoProofTSFrom: quoteLineInfo.timeStampFrom || null,
          videoProofTSTo: quoteLineInfo.timeStampTo || null,
          Summary: submissionDetails.summary || null,
          // grievanceSummary: submissionDetails.summary || null,
          grievanceOption: additionalDetails.option || null,
          documentaryProofLink: additionalDetails.webLink || null,
          uploadedFile: additionalDetails.ufIDName || null,
          videoProofLink: videoProofDetails.videoProof || null,
          proofDetail: submissionDetails.proofDetail || null,
          videoProofTS: videoProofDetails.videoProofTSFrom || null,
          videoProofTST: videoProofDetails.videoProofTSTo || null,
         
          name: personalInfo.fullName || null,
          date: submissionDetails.dateOfSubmission || null,
          // createdOn: submissionDetails.createdOn || null,
        };

        // Filter out null values
        const filteredData = Object.fromEntries(
          Object.entries(data).filter(([_, value]) => value !== null)
        );

        setDataList(filteredData);
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error.message || "Error fetching details", 2);
    }
  };

  const rendercontentDetails = (grievanceType: string, data: any) => {
    if (!grievanceType) return null;

    if (grievanceType === "Text" && data.quoteLineText) {
      return (
        <Col span={24}>
          <strong>Please quote exact lines/paras that violate the Code of Ethics</strong>
          <div style={{ marginTop: 2 }}>{data.quoteLineText}</div>
        </Col>
      );
    }

    // if (grievanceType === "Video") {
    //   return (
    //     <>
    //       {data.quoteLineVideo && (
    //         <Col span={24}>
    //           <strong>Video Proof Link</strong>
    //           <div style={{ marginTop: 2 }}>{data.quoteLineVideo}</div>
    //         </Col>
    //       )}
    //       {data.videoProofTSFrom && (
    //         <Col span={12}>
    //           <strong>Time Stamp From</strong>
    //           <div style={{ marginTop: 2 }}>{data.videoProofTSFrom}</div>
    //         </Col>
    //       )}
    //       {data.videoProofTSTo && (
    //         <Col span={12}>
    //           <strong>Time Stamp To</strong>
    //           <div style={{ marginTop: 2 }}>{data.videoProofTSTo}</div>
    //         </Col>
    //       )}
    //     </>
    //   );
    // }

    return null;
  };

  return (
    <div style={{ maxWidth: 900, margin: "auto" }}>
      <Row gutter={[16, 16]}>
        {Object.entries(datalist).map(([key, value]) => {
          if (!value) return null; // Skip rendering if value is empty
          
          const isLongText = formatLabel(key).length > 60;

          if (key === "grievanceType") {
            return (
              <Col span={24} key={key}>
                <strong>{formatLabel(key)}</strong>
                <div style={{ marginTop: 2, padding: "0px" }}>{value}</div>
                {rendercontentDetails(value as string, datalist)}
              </Col>
            );
          }

          return (
            <Col span={isLongText ? 24 : 12} key={key}>
              <strong>{formatLabel(key)}</strong>
              <div style={{ marginTop: 2, padding: "0px" }}>{value}</div>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};

const formatLabel = (key: string) => {
  const labels: { [key: string]: string } = {
    firstName: "First Name",
    lastName: "Last Name",
    phoneNumber: "Phone Number",
    email: "Email",
    fullAddress: "Full Address",
    state: "State",
    publicationDate: "Date of Publication",
    pinCode: "Pin Code",
    grievanceLink: "Submit the Link to the content for which grievance is being filed",
    grievanceType: "Please select an option if your grievance is about content published in text form or video.",
    quoteLineVideo: 'Please quote the exact URL of the video and timestamp of that part of the video which in your view violates the Code of Ethics.',
    videoProofTSFrom: 'Time Stamp From',
    videoProofTSTo: 'Time Stamp To',
    Summary: "Please summarise details of the content which is in violation and specify how it is a violation with respect to the Code of Ethics. Please specify the exact provision from the Code of Ethics that you consider has been violated.",
    grievanceSummary: "Please quote exact lines/ paras of the content that according to you is in violation of the Code of Ethics. Please specify the exact words or para of the article.",
    grievanceOption: "If you think that any fact, data, document, research material, speech, or statement is wrongly reported/misquoted/misrepresented, please upload or link the correct version.",
    documentaryProofLink: "Submit a web Link for documentary proof",
    uploadedFile: "Uploaded File",
    videoProofLink: "Video Proof Link",
    // weblink: "Submit a web Link for documentary proof",
    proofDetail: "Please give a brief detail of proof submitted you",
    videoProofTS: 'Time Stamp From',
    videoProofTST: 'Time Stamp To',
  
    name: "Name",
    date: "Date",
    // createdOn: "Created On",
  };
  return labels[key] || key;
};

export default Details;









// import React, { useEffect, useState } from "react";
// import { Row, Col, message } from "antd";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";

// interface DetailsProps {
//   selectedUser: any;
// }

// const Details: React.FC<DetailsProps> = ({ selectedUser }) => {
//   const [datalist, setDataList] = useState<Record<string, any>>({});

//   useEffect(() => {
//     if (selectedUser?.id) {
//       fetchData();
//     }
//   }, [selectedUser]);

//   const fetchData = async () => {
//     try {
//       const response: any = await featuredFetch<ApiResult<any>>({
//         input: `support/grievance/details/${selectedUser.id}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response.status === 1) {
//         const dat=response.payload[0]
//         console.log('dat',dat)
//         const data = {
//           firstName: dat.firstName ?? "-",
//           lastName: dat.lastName ?? "-",
//           phoneNumber: dat.phone ?? "-",
//           email: dat.email ?? "-",
//           fullAddress: dat.address ?? "-",
//           state: dat.state ?? "-",
//           pinCode: dat.pincode ?? "-",
//           grievanceLink: dat.webLink ?? "-", 
//           publicationDate: dat.submitDate ?? "-",
//           grievanceType: dat.grievanceType ?? "-", 
//           grievanceSummary: dat.summary ?? "-", 
//           incorrectFactDetails: dat.incorrectFactDetails ?? "-", 
//           grievanceOption: dat.quoteOption ?? "-", 
//           declaration: dat.declaration ?? "-", 
//           name: dat.fullName ?? "-",
//           date: dat.createdOn ?? "-",
//         };
       
//         // const data = {
//         //   firstName: dat.firstName ?? "-",
//         //   lastName: dat.lastName ?? "-",
//         //   phoneNumber: dat.phone ?? "-",
//         //   email: dat.email ?? "-",
//         //   fullAddress: dat.address ?? "-",
//         //   state: dat.state ?? "-",
//         //   pinCode: dat.pincode ?? "-",
//         //   grievanceLink: dat.webLink ?? "-",
//         //   publicationDate: dat.submitDate ?? "-",
//         //   grievanceSummary: dat.summary ?? "-",
//         //   grievanceOption: dat.quoteOption ?? "-",
//         //   proofDetail: dat.proofDetail ?? "-",
//         //   grievanceText: dat.quoteLineText ?? "-",
//         //   grievanceVideo: dat.quoteLineVideo ?? "-",
//         //   videoProof: dat.videoProof ?? "-",
//         //   videoProofTSFrom: dat.videoProofTSFrom ?? "-",
//         //   videoProofTSTo: dat.videoProofTSTo ?? "-",
//         //   ufIDName: dat.ufIDName ?? "-",
//         //   name: dat.fullName ?? "-",
//         //   date: dat.createdOn ?? "-",
//         // };
        
//         setDataList(data);
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       message.error(error.message || "Error fetching details");
//     }
//   };

//   return (
//     <div style={{ maxWidth: 900, margin: "auto" }}>
//       <Row gutter={[16, 16]}>
//         {Object.entries(datalist).map(([key, value]) => (
//           <Col span={12} key={key}>
//             <strong>{formatLabel(key)}:</strong>
//             <div style={{ marginTop: 2, padding: "0px" }}>
//               {value}
//             </div>
//           </Col>
//         ))}
//       </Row>
//     </div>
//   );
// };

// const formatLabel = (key: string) => {
//   const labels: { [key: string]: string } = {
//     firstName: "First Name",
//     lastName: "Last Name",
//     phoneNumber: "Phone Number",
//     email: "Email",
//     fullAddress: "Full Address",
//     state: "State",
//     pinCode: "Pin Code",
//     grievanceLink: "Grievance Link",
//     publicationDate: "Date of Publication",
//     grievanceType: "Grievance Type",
//     grievanceSummary: "Grievance Summary",
//     incorrectFactDetails: "Incorrect Fact Details",
//     grievanceOption: "Grievance Option",
//     declaration: "Declaration",
//     name: "Name",
//     date: "Date",
//   };
//   return labels[key] || key;
// };

// export default Details;

// import React, { useEffect, useState } from "react";
// import { Row, Col, message } from "antd";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";

// interface DetailsProps {
//   selectedUser: any;
// }

// const Details: React.FC<DetailsProps> = ({ selectedUser }) => {
//   const [datalist, setDataList] = useState<Record<string, any>>({});

//   useEffect(() => {
//     if (selectedUser?.id) {
//       fetchData();
//     }
//   }, [selectedUser]);

//   const fetchData = async () => {
//     try {
//       const response: any = await featuredFetch<ApiResult<any>>({
//         input: `support/grievance/details/${selectedUser.id}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response.status === 1) {
//         const dat = response.payload[0];
//         const data = {
//           firstName: dat.firstName ?? "-",
//           lastName: dat.lastName ?? "-",
//           phoneNumber: dat.phone ?? "-",
//           email: dat.email ?? "-",
//           fullAddress: dat.address ?? "-",
//           state: dat.state ?? "-",
//           pinCode: dat.pincode ?? "-",
          
//           publicationDate: dat.submitDate ?? "-",
//           grievanceLink: dat.submitLink ?? "-", 
//           grievanceType: dat.grievanceType ?? "-", 
//           grievanceSummary: dat.summary ?? "-", 
//           // incorrectFactDetails: dat.incorrectFactDetails ?? "-", 
//           grievanceOption: dat.quoteOption ?? "-", 
//           declaration: dat.declaration ?? "-", 
//           name: dat.fullName ?? "-",
//           date: dat.createdOn ?? "-",
//         };
        
//         setDataList(data);
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       message.error(error.message || "Error fetching details");
//     }
//   };

//   return (
//     <div style={{ maxWidth: 900, margin: "auto" }}>
//       <Row gutter={[16, 16]}>
//         {Object.entries(datalist).map(([key, value]) => {
//           const isLongText = formatLabel(key).length > 60;
//           return (
//             <Col span={isLongText ? 24 : 12} key={key}>
//               <strong>{formatLabel(key)}</strong>
//               <div style={{ marginTop: 2, padding: "0px" }}>{value}</div>
//             </Col>
//           );
//         })}
//       </Row>
//     </div>
//   );
// };

// const formatLabel = (key: string) => {
//   const labels: { [key: string]: string } = {
//     firstName: "First Name",
//     lastName: "Last Name",
//     phoneNumber: "Phone Number",
//     email: "Email",
//     fullAddress: "Full Address",
//     state: "State",
//     publicationDate: "Date of Publication",
//     pinCode: "Pin Code",
//     grievanceLink: "Submit the Link to the content for which grievance is being filled",
//     grievanceType: "Please select an option if your grievance is about content published in text form or video.",
//     grievanceSummary: "Please summarise details of the content which is in violation and specify how it is a violation with respect to the Code of Ethics. Please specify the exact provision from the Code of Ethics that you consider has been violated.",
//     grievanceOption: "If you think that any fact, data, document, research material, speech or statement is wrongly reported/ misreported/ misquoted or distorted in the above mentioned content, please upload an authentic version of the same or provide a web link of the same. In case of a video proof, please uploads only a link of the video.",
//     declaration: "Declaration",
//     name: "Name",
//     date: "Date",
//   };
//   return labels[key] || key;
// };

// export default Details;







// import React, { useEffect, useState } from "react";
// import { Row, Col, message } from "antd";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";

// interface DetailsProps {
//   selectedUser: any;
// }

// const Details: React.FC<DetailsProps> = ({ selectedUser }) => {
//   const [datalist, setDataList] = useState<Record<string, any>>({});

//   useEffect(() => {
//     if (selectedUser?.id) {
//       fetchData();
//     }
//   }, [selectedUser]);

//   const fetchData = async () => {
//     try {
//       const response: any = await featuredFetch<ApiResult<any>>({
//         input: `support/grievance/details/${selectedUser.id}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response.status === 1) {
//         const dat=response.payload[0]
//         console.log('dat',dat)
//         const data = {
//           firstName: dat.firstName ?? "-",
//           lastName: dat.lastName ?? "-",
//           phoneNumber: dat.phone ?? "-",
//           email: dat.email ?? "-",
//           fullAddress: dat.address ?? "-",
//           state: dat.state ?? "-",
//           pinCode: dat.pincode ?? "-",
//           grievanceLink: dat.webLink ?? "-", 
//           publicationDate: dat.submitDate ?? "-",
//           grievanceType: dat.grievanceType ?? "-", 
//           grievanceSummary: dat.summary ?? "-", 
//           incorrectFactDetails: dat.incorrectFactDetails ?? "-", 
//           grievanceOption: dat.quoteOption ?? "-", 
//           declaration: dat.declaration ?? "-", 
//           name: dat.fullName ?? "-",
//           date: dat.createdOn ?? "-",
//         };
       
//         // const data = {
//         //   firstName: dat.firstName ?? "-",
//         //   lastName: dat.lastName ?? "-",
//         //   phoneNumber: dat.phone ?? "-",
//         //   email: dat.email ?? "-",
//         //   fullAddress: dat.address ?? "-",
//         //   state: dat.state ?? "-",
//         //   pinCode: dat.pincode ?? "-",
//         //   grievanceLink: dat.webLink ?? "-",
//         //   publicationDate: dat.submitDate ?? "-",
//         //   grievanceSummary: dat.summary ?? "-",
//         //   grievanceOption: dat.quoteOption ?? "-",
//         //   proofDetail: dat.proofDetail ?? "-",
//         //   grievanceText: dat.quoteLineText ?? "-",
//         //   grievanceVideo: dat.quoteLineVideo ?? "-",
//         //   videoProof: dat.videoProof ?? "-",
//         //   videoProofTSFrom: dat.videoProofTSFrom ?? "-",
//         //   videoProofTSTo: dat.videoProofTSTo ?? "-",
//         //   ufIDName: dat.ufIDName ?? "-",
//         //   name: dat.fullName ?? "-",
//         //   date: dat.createdOn ?? "-",
//         // };
        
//         setDataList(data);
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       message.error(error.message || "Error fetching details");
//     }
//   };

//   return (
//     <div style={{ maxWidth: 900, margin: "auto" }}>
//       <Row gutter={[16, 16]}>
//         {Object.entries(datalist).map(([key, value]) => (
//           <Col span={12} key={key}>
//             <strong>{formatLabel(key)}:</strong>
//             <div style={{ marginTop: 2, padding: "0px" }}>
//               {value}
//             </div>
//           </Col>
//         ))}
//       </Row>
//     </div>
//   );
// };

// const formatLabel = (key: string) => {
//   const labels: { [key: string]: string } = {
//     firstName: "First Name",
//     lastName: "Last Name",
//     phoneNumber: "Phone Number",
//     email: "Email",
//     fullAddress: "Full Address",
//     state: "State",
//     pinCode: "Pin Code",
//     grievanceLink: "Grievance Link",
//     publicationDate: "Date of Publication",
//     grievanceType: "Grievance Type",
//     grievanceSummary: "Grievance Summary",
//     incorrectFactDetails: "Incorrect Fact Details",
//     grievanceOption: "Grievance Option",
//     declaration: "Declaration",
//     name: "Name",
//     date: "Date",
//   };
//   return labels[key] || key;
// };

// export default Details;