import listings from "@/data/listings";
import React from "react";

const PropertyDetails = ({id}) => {
  const data = listings.filter((elm) => elm.id == id)[0] || listings[0];
  const columns = [
    [
      {
        label: data.propertyId ? "Property ID" : "",
        value: data.propertyId ? data.propertyId : "",
      },
      {
        label: data.lotSize ? "Lot Dimensions" : "",
        value: data.lotSize ? data.lotSize : "",
      },
      {
        label: data.basement ? "Basement" : "",
        value: data.basement ? data.basement.join(", ") : "",
      },
      {
        label: "Property Type",
        value: data.propertySubType,
      },
      {
        label: "",
        value: "",
      },
    ],
    [
      {
        label: "Listing ID",
        value: data.id,
      },
      {
        label: Object.keys(data.parkingFeatures).length > 0 ? "Parking Feature" : "",
        value: Object.keys(data.parkingFeatures).length > 0 ? data.parkingFeatures.join(", ") : "",
      },
      {
        label: data.tax && data.taxYear ? "Tax" : "",
        value: data.tax && data.taxYear ? data.tax + " (" + data.taxYear + ")" : "",
      },
      {
        label: "",
        value: "",
      },
      // {
      //   label: "Property Type",
      //   value: data.propertyType,
      // },
    ],
  ];

  return (
    <div className="row">
      {columns.map((column, columnIndex) => (
        <div key={columnIndex} className="col-md-6 col-xl-6">
          {column.map((detail, index) => (
            <div key={index} className="d-flex justify-content-between">
              <div className="pd-list">
                <p className="fw600 mb10 ff-heading dark-color">
                  {detail.label}
                </p>
              </div>
              <div className="pd-list">
                <p className="text mb10">{detail.value}</p>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default PropertyDetails;
