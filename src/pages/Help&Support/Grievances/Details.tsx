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
        const dat = response.payload[0];
        const data = {
          firstName: dat.firstName ?? "-",
          lastName: dat.lastName ?? "-",
          phoneNumber: dat.phone ?? "-",
          email: dat.email ?? "-",
          fullAddress: dat.address ?? "-",
          state: dat.state ?? "-",
          pinCode: dat.pincode ?? "-",
          
          publicationDate: dat.submitDate ?? "-",
          grievanceLink: dat.webLink ?? "-", 
          grievanceType: dat.grievanceType ?? "-", 
          grievanceSummary: dat.summary ?? "-", 
          // incorrectFactDetails: dat.incorrectFactDetails ?? "-", 
          grievanceOption: dat.quoteOption ?? "-", 
          declaration: dat.declaration ?? "-", 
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

  return (
    <div style={{ maxWidth: 900, margin: "auto" }}>
      <Row gutter={[16, 16]}>
        {Object.entries(datalist).map(([key, value]) => {
          const isLongText = formatLabel(key).length > 60;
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
    grievanceLink: "Submit the Link to the content for which grievance is being filled",
    grievanceType: "Please select an option if your grievance is about content published in text form or video.",
    grievanceSummary: "Please summarise details of the content which is in violation and specify how it is a violation with respect to the Code of Ethics. Please specify the exact provision from the Code of Ethics that you consider has been violated.",
    grievanceOption: "If you think that any fact, data, document, research material, speech or statement is wrongly reported/ misreported/ misquoted or distorted in the above mentioned content, please upload an authentic version of the same or provide a web link of the same. In case of a video proof, please uploads only a link of the video.",
    declaration: "Declaration",
    name: "Name",
    date: "Date",
  };
  return labels[key] || key;
};

export default Details;