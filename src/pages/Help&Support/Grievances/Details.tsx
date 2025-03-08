

import React from "react";
import { Row, Col } from "antd";

const detailsData = {
  firstName: "अमित",
  lastName: "कुमार",
  phoneNumber: "+919876543210",
  email: "amit.kumar@example.com",
  fullAddress: "नई दिल्ली, भारत",
  state: "दिल्ली",
  pinCode: "110001",
  grievanceLink: "https://google.com/",
  publicationDate: "08-03-2024",
  grievanceType: "Text",
  grievanceSummary: "यह सामग्री पत्रकारिता  का उल्लंघन करती है।",
  incorrectFactDetails: "यहां गलत तथ्य प्रस्तुत किए गए हैं।",
  grievanceOption: "Misreporting",
  declaration: "I hereby declare that all the information furnished above is true.",
  name: "अमित कुमार",
  date: "08-03-2024",
};

const Details: React.FC = () => {
  return (
    <div style={{ maxWidth: 900, margin: "auto" }}>
      <Row gutter={[16, 16]}>
        {Object.entries(detailsData).map(([key, value]) => (
          <Col span={12} key={key}>
            <strong>{formatLabel(key)}:</strong>
            <div style={{ marginTop: 2, padding: "0px"}}>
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

