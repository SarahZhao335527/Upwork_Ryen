'use client'

import { useState } from "react";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

const LoginSignupModal = () => {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div
      className="modal fade"
      id="loginSignupModal"
      tabIndex="-1"
      aria-labelledby="loginSignupModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header border-0">
            <ul className="nav nav-tabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link ${activeTab === "login" ? "active" : ""}`}
                  onClick={() => setActiveTab("login")}
                >
                  登录
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link ${activeTab === "signup" ? "active" : ""}`}
                  onClick={() => setActiveTab("signup")}
                >
                  注册
                </button>
              </li>
            </ul>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div className="tab-content">
            <div
              className={`tab-pane fade ${activeTab === "login" ? "show active" : ""}`}
              id="login"
              role="tabpanel"
            >
              <SignIn />
            </div>
            <div
              className={`tab-pane fade ${activeTab === "signup" ? "show active" : ""}`}
              id="signup"
              role="tabpanel"
            >
              <SignUp />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignupModal;
