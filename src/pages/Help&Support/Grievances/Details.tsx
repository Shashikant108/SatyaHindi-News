import React, { useEffect, useState } from "react";
import { Row, Col, message} from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";

interface DetailsProps {
  selectedUser: any;
}

const Details: React.FC<DetailsProps> = ({ selectedUser }) => {
  const [datalist, setDataList] = useState<Record<string, any>>({});
  // const [form] = Form.useForm();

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
        const dat = response.payload[0];

        const data = {
          firstName: dat.firstName ?? "-",
          lastName: dat.lastName ?? "-",
          phoneNumber: dat.phone ?? "-",
          email: dat.email ?? "-",
          fullAddress: dat.address ?? "-",
          state: dat.state ?? "-",
          pinCode: dat.pincode ?? "-",
          publicationDate: dat.dateOfPublication ?? "-",
          grievanceLink: dat.submitLink ?? "-",
          grievanceType: dat.quoteLineOption ?? "-",
          grievanceSummary: dat.summary ?? "-",
          grievanceOption: dat.options ?? "-",
          documentaryProofLink: dat.webLink ?? "-",
          uploadedFile: dat.ufIDName ?? "-",
          videoProofLink: dat.videoProof ?? "-",
          timeStampFrom: dat.videoProofTSFrom ?? "-",
          timeStampTo: dat.videoProofTSTo ?? "-",
          name: dat.fullName ?? "-",
          date: dat.createdOn ?? "-",
        };

        setDataList(data);
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error.message || "Error fetching details");
    }
  };

  const renderGrievanceDetails = (grievanceType: string, data: any) => {
    if (!grievanceType) return null;

    if (grievanceType === "छपी सामग्री (Text)") {
      return (
        <Col span={24}>
          <strong>Please quote exact lines/paras that violate the Code of Ethics:</strong>
          <div style={{ marginTop: 2 }}>{data.grievanceSummary || "-"}</div>
        </Col>
      );
    }

    if (grievanceType === "वीडियो (Video)") {
      return (
        <>
          <Col span={24}>
            <strong>Video Proof Link</strong>
            <div style={{ marginTop: 2 }}>{data.videoProofLink || "-"}</div>
          </Col>
          <Col span={12}>
            <strong>Time Stamp From</strong>
            <div style={{ marginTop: 2 }}>{data.timeStampFrom || "-"}</div>
          </Col>
          <Col span={12}>
            <strong>Time Stamp To</strong>
            <div style={{ marginTop: 2 }}>{data.timeStampTo || "-"}</div>
          </Col>
        </>
      );
    }

    return null;
  };

  return (
    <div style={{ maxWidth: 900, margin: "auto" }}>
      <Row gutter={[16, 16]}>
        {Object.entries(datalist).map(([key, value]) => {
          const isLongText = formatLabel(key).length > 60;

          if (key === "grievanceType") {
            return (
              <Col span={24} key={key}>
                <strong>{formatLabel(key)}</strong>
                <div style={{ marginTop: 2, padding: "0px" }}>{value}</div>
                {renderGrievanceDetails(value as string, datalist)}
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
    grievanceSummary:
      "Please quote exact lines/paras of the content that violate the Code of Ethics.",
    grievanceOption:
      "If you think that any fact, data, document, research material, speech, or statement is wrongly reported/misquoted/misrepresented, please upload or link the correct version.",
    name: "Name",
    date: "Date",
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