"use client";

import React,{useState, useEffect} from "react";

const ScheduleTour = () => {
  const tabs = [
    {
      id: "inperson",
      label: "In Person",
    },
    {
      id: "videochat",
      label: "Video Chat",
    },
  ];
  
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const fixScheduleTour = () => {
    if(window.scrollY > 603) {
      document.getElementById('schedule-tour').style.top = '116px'
      document.getElementById('schedule-tour').style.position = 'fixed'
    } else {
      document.getElementById('schedule-tour').style.top = ''
      document.getElementById('schedule-tour').style.position = ''
    }
  }

  useEffect(() => {
    if(window.innerWidth >= 992) {
      window.addEventListener("scroll", fixScheduleTour);
      return () => {
        window.removeEventListener("scroll", fixScheduleTour);
      };
    }
  }, []);

  const sendEmail = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if(!e.target.form.checkValidity()) {
      e.target.form.reportValidity()
      return
    }

    setIsSendingEmail(true)
    const response = await fetch('/api/send-schedule-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: e.target.form.input_type.value,
          time: e.target.form.input_time.value,
          name: e.target.form.input_name.value,
          phone: e.target.form.input_phone.value,
          email: e.target.form.input_email.value,
          message: e.target.form.input_message.value
        }),
      });
    if(response.ok) {
      setEmailSent(true);
      setTimeout(() => {
        setEmailSent(false);
      }, 3000);
    } else {
      alert('Send Email failure, Please retry later');
    }
    setIsSendingEmail(false)
  }

  return (
    <div id="schedule-tour" className="default-box-shadow1 bdrs12 bdr1 p30 mb30 overflow-hidden" style={{width:'386px'}}>
      <h4 className="form-title mb5">Schedule a Tour</h4>
      <p className="text">Choose your preferred day</p>
      <div className="ps-navtab">
        <ul className="nav nav-pills mb-3" id="pills-tab" role="tablist">
          {tabs.map((tab) => (
            <li className="nav-item" key={tab.id} role="presentation">
              <button
                className={`nav-link${
                  tab.id === "inperson" ? " active mr15 mb5-lg" : ""
                }`}
                id={`pills-${tab.id}-tab`}
                data-bs-toggle="pill"
                data-bs-target={`#pills-${tab.id}`}
                type="button"
                role="tab"
                aria-controls={`pills-${tab.id}`}
                aria-selected={tab.id === "inperson" ? "true" : "false"}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
        {/* End nav-pills */}

        <div className="tab-content" id="pills-tabContent">
          {tabs.map((tab) => (
            <div
              className={`tab-pane fade${
                tab.id === "inperson" ? " show active" : ""
              }`}
              id={`pills-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`pills-${tab.id}-tab`}
              key={tab.id}
            >
              <form className="form-style1">
                <input id="input_type" type="hidden" value={tab.label}/>
                <div className="row">
                  <div className="col-md-12">
                    <div className="mb20">
                      <input
                        id="input_time"
                        type="text"
                        className="form-control"
                        placeholder="Time"
                        required
                      />
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <div className="col-lg-12">
                    <div className="mb20">
                      <input
                        id="input_name"
                        type="text"
                        className="form-control"
                        placeholder="Name"
                        required
                      />
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <div className="col-lg-12">
                    <div className="mb20">
                      <input
                        id="input_phone"
                        type="text"
                        className="form-control"
                        placeholder="Phone"
                        required
                      />
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <div className="col-md-12">
                    <div className="mb20">
                      <input
                        id="input_email"
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        required
                      />
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <div className="col-md-12">
                    <div className="mb10">
                      <textarea
                        id="input_message"
                        cols={30}
                        rows={4}
                        placeholder="Enter Your Messages"
                        defaultValue={""}
                      />
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <div className="col-md-12">
                    <div className="d-grid">
                      <button type="submit" className="ud-btn btn-thm" onClick={sendEmail} disabled={isSendingEmail}>
                        {isSendingEmail ? 'Sending...' : 'Submit a Tour Request'}
                        {isSendingEmail ? '' : (<i className="fal fa-arrow-right-long" />)}
                      </button>
                    </div>
                  </div>
                  {/* End .col-12 */}
                </div>
              </form>
            </div>
          ))}
        </div>
      </div>
      {emailSent && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2000
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              width: '400px',
              maxWidth: '90%'
            }}
          >
            <h4 style={{ marginTop: 0 }}>Schedule a Tour</h4>
            <div style={{ color: '#4CAF50', marginBottom: '15px' }}>
              Thank you! We will contact you later!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleTour;
