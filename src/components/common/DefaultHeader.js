"use client";

import MainMenu from "@/components/common/MainMenu";
import ScrollingNotification from "@/components/common/ScrollingNotification";
import ClerkAuthSection from "@/components/common/ClerkAuthSection";
import MySearchesButton from "@/components/common/MySearchesButton";
import LangSwitch from "@/i18n/LangSwitch";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const Header = () => {
  const [navbar, setNavbar] = useState(false);

  const changeBackground = () => {
    if (window.scrollY >= 10) {
      setNavbar(true);
    } else {
      setNavbar(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", changeBackground);
    return () => {
      window.removeEventListener("scroll", changeBackground);
    };
  }, []);

  return (
    <>
      <header className={`header-nav ${navbar ? "sticky" : ""}`}>
        <nav>
          <div className="container">
            <div className="row align-items-center justify-content-between">
              <div className="col-auto">
                <div className="d-flex align-items-center">
                  <div className="logos">
                    <Link className="header-logo" href="/">
                      <span className="title">RedaHomes</span>
                    </Link>
                  </div>
                  <div className="notification-wrapper">
                    <ScrollingNotification />
                  </div>
                </div>
              </div>
              
              {/* 右侧区域 - 包含菜单和语言切换 */}
              <div className="col-auto">
                <div className="d-flex align-items-center gap-3">
                  {/* 桌面菜单区域 */}
                  <div className="desktop-menu">
                <div className="d-flex align-items-center gap-2">
                  <MainMenu />
                  <MySearchesButton />
                  <ClerkAuthSection />
                    </div>
                  </div>
                  
                  {/* 语言切换 - 独立显示，所有屏幕尺寸都可见 */}
                  <div className="language-switch-area">
                    <LangSwitch />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Header;
