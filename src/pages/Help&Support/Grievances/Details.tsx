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
        const dat=response.payload[0]
        console.log('dat',dat)
        const data = {
          firstName: dat.firstName ?? "-",
          lastName: dat.lastName ?? "-",
          phoneNumber: dat.phone ?? "-",
          email: dat.email ?? "-",
          fullAddress: dat.address ?? "-",
          state: dat.state ?? "-",
          pinCode: dat.pincode ?? "-",
          grievanceLink: dat.webLink ?? "-", 
          publicationDate: dat.submitDate ?? "-",
          grievanceType: dat.grievanceType ?? "-", 
          grievanceSummary: dat.summary ?? "-", 
          incorrectFactDetails: dat.incorrectFactDetails ?? "-", 
          grievanceOption: dat.quoteOption ?? "-", 
          declaration: dat.declaration ?? "-", 
          name: dat.fullName ?? "-",
          date: dat.createdOn ?? "-",
        };
       
        // const data = {
        //   firstName: dat.firstName ?? "-",
        //   lastName: dat.lastName ?? "-",
        //   phoneNumber: dat.phone ?? "-",
        //   email: dat.email ?? "-",
        //   fullAddress: dat.address ?? "-",
        //   state: dat.state ?? "-",
        //   pinCode: dat.pincode ?? "-",
        //   grievanceLink: dat.webLink ?? "-",
        //   publicationDate: dat.submitDate ?? "-",
        //   grievanceSummary: dat.summary ?? "-",
        //   grievanceOption: dat.quoteOption ?? "-",
        //   proofDetail: dat.proofDetail ?? "-",
        //   grievanceText: dat.quoteLineText ?? "-",
        //   grievanceVideo: dat.quoteLineVideo ?? "-",
        //   videoProof: dat.videoProof ?? "-",
        //   videoProofTSFrom: dat.videoProofTSFrom ?? "-",
        //   videoProofTSTo: dat.videoProofTSTo ?? "-",
        //   ufIDName: dat.ufIDName ?? "-",
        //   name: dat.fullName ?? "-",
        //   date: dat.createdOn ?? "-",
        // };
        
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
        {Object.entries(datalist).map(([key, value]) => (
          <Col span={12} key={key}>
            <strong>{formatLabel(key)}:</strong>
            <div style={{ marginTop: 2, padding: "0px" }}>
              {value}
            </div>
          </Col>
        ))}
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
    pinCode: "Pin Code",
    grievanceLink: "Grievance Link",
    publicationDate: "Date of Publication",
    grievanceType: "Grievance Type",
    grievanceSummary: "Grievance Summary",
    incorrectFactDetails: "Incorrect Fact Details",
    grievanceOption: "Grievance Option",
    declaration: "Declaration",
    name: "Name",
    date: "Date",
  };
  return labels[key] || key;
};

export default Details;
