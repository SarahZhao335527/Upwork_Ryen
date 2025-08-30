"use client";
import Select from "react-select";
import { useTranslations } from 'next-intl';

const ScheduleForm = () => {
  const t = useTranslations('common');
  
  const inqueryType = [
    { value: "Engineer", label: t("Engineer") },
    { value: "Doctor", label: t("Doctor") },
    { value: "Employee", label: t("Employee") },
    { value: "Employee", label: t("Employee") },
    { value: "Businessman", label: t("Businessman") },
    { value: "Other", label: t("Other") },
  ];

  const customStyles = {
    option: (styles, { isFocused, isSelected, isHovered }) => {
      return {
        ...styles,
        backgroundColor: isSelected
          ? "#eb6753"
          : isHovered
          ? "#eb675312"
          : isFocused
          ? "#eb675312"
          : undefined,
      };
    },
  };

  return (
    <form className="form-style1">
      <div className="row">
        <div className="col-lg-12">
          <div className="mb20">
            <label className="heading-color ff-heading fw600 mb10">{t('Name')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={t('Name')}
              required
            />
          </div>
        </div>
        {/* End .col-12 */}

        <div className="col-lg-12">
          <div className="mb20">
            <label className="heading-color ff-heading fw600 mb10">{t('Phone')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={t('Enter your phone')}
              required
            />
          </div>
        </div>
        {/* End .col-12 */}

        <div className="col-md-12">
          <div className="mb20">
            <label className="heading-color ff-heading fw600 mb10">{t('Email')}</label>
            <input
              type="email"
              className="form-control"
              placeholder={t('ibthemes21@gmail.com')}
              required
            />
          </div>
        </div>
        {/* End .col-12 */}

        <div className="col-md-12">
          <div className="widget-wrapper sideborder-dropdown mb20">
            <label className="heading-color ff-heading fw600 mb10">
              {t('I\'m a')}
            </label>
            <div className="form-style2 input-group">
              <Select
                defaultValue={[inqueryType[0]]}
                name="colors"
                options={inqueryType}
                styles={customStyles}
                className="custom-react_select"
                classNamePrefix="select"
                required
                isClearable={false}
              />
            </div>
          </div>
        </div>
        {/* End .col-12 */}

        <div className="col-md-12">
          <div className="mb10">
            <label className="heading-color ff-heading fw600 mb10">
              {t('Message')}
            </label>
            <textarea
              cols={30}
              rows={4}
              placeholder={t('Hello, I am interested in [Renovated apartment at last floor]')}
              defaultValue={""}
            />
          </div>
        </div>
        {/* End .col-12 */}

        <div className="checkbox-style1 d-block d-sm-flex align-items-center justify-content-between mb10">
          <label className="custom_checkbox fz14 ff-heading">
            {t('By submitting this form I agree to Terms of Use')}
            <input type="checkbox" />
            <span className="checkmark" />
          </label>
        </div>
        {/* End .col-12 */}

        <div className="col-md-12">
          <div className="d-grid">
            <button type="submit" className="ud-btn btn-thm">
              {t('Submit a Tour Request')}
              <i className="fal fa-arrow-right-long" />
            </button>
          </div>
        </div>
        {/* End .col-12 */}
      </div>
    </form>
  );
};

export default ScheduleForm;
