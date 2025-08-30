"use client";
import listings from "@/data/listings";
import React, { useState } from "react";
import { useTranslations } from 'next-intl';

const ProperytyDescriptions = ({id}) => {
  const t = useTranslations('common');
  const [isExpanded, setIsExpanded] = useState(false);
  const data = listings.filter((elm) => elm.id == id)[0] || listings[0];
  
  // If description is longer than 300 characters, we'll show a "Show more" button
  const shouldShowMore = data.description && data.description.length > 300;
  const shortDescription = shouldShowMore && !isExpanded 
    ? data.description.substring(0, 300) + '...'
    : data.description;

  return (
    <>
      <p className="text mb10">
        {shortDescription || 'No description available.'}
      </p>
      {shouldShowMore && (
        <div className="agent-single-accordion">
          <div className="accordion accordion-flush" id="accordionFlushExample">
            <div className="accordion-item">
              <h2 className="accordion-header" id="flush-headingOne">
                <button
                  className="accordion-button p-0"
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? t('Show less') : t('Show more')}
                </button>
              </h2>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProperytyDescriptions;
