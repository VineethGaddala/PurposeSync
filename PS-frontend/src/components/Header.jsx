import React, { useState, useEffect } from "react";
import { FaHome, FaUserFriends, FaUsers, FaUser, FaBell, FaSearch, FaRobot, FaStar, FaStarAndCrescent, FaStarOfLife, FaStarHalf, FaStarOfDavid, FaRegStar, FaGrinStars, FaMagic } from "react-icons/fa";
import { FiDownload } from "react-icons/fi";
import Robot from '../assets/icons/Robot.svg';
import { Link, NavLink } from "react-router-dom";
import "../styles/Header.css";
import { useNotifications } from "../context/NotificationsContext";
import { usePWAInstall } from "../context/PWAInstallContext";
const navItems = [
  { label: "Home", icon: <FaHome /> },
  { label: "Explore", icon: <FaSearch /> }, 
  { label: "Deep Dive", icon: <FaMagic /> },
  { label: "Friends", icon: <FaUserFriends /> },
  { label: "Profile", icon: <FaUser /> },
];

function Header({ hideTopNav = false }) {
  const { newNotificationCount } = useNotifications();
  // Use the centralized PWA install state and handler
  const { showInstallButton, handleInstallClick } = usePWAInstall();

  return (
    <header className="shadow-sm px-2  px-md-4 font-sans" id="header">
      {!hideTopNav && (
        <div
          className="top-nav d-flex align-items-end justify-content-between flex-wrap mb-2"
          style={{ height: '50px' }}
        >
          <span
            className=" "
            id="logo"
            style={{ letterSpacing: "1px", fontWeight: 500}}
          >
            PurposeSync
          </span>
          <div className="d-flex gap-2 mt-2 mt-md-0">
            
            {showInstallButton && (
              <button
                onClick={handleInstallClick}
                className="btn rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: 40, height: 40, border: 'none', }}
                title="Install App"
              >
                <FiDownload size={20} color="white" />
              </button>
            )}

            <Link
              to={  "/user/notifications" }
              className="btn rounded-circle d-flex align-items-center justify-content-center position-relative"
              style={{ width: 40, height: 40 }}
              title="Notifications"
            > 
              <FaBell size={20} color="white" />
              {newNotificationCount > 0 && (
                <span 
                  className="position-absolute rounded-circle"
                />
              )}
            </Link>

            {/* <Link
              to={  "/user/AssistantChat" }
              className="btn rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: 40, height: 40 }}
              title="Deep Dive AI Assistant"
            >
              <img src={ Robot } alt="Ai Assistant" style={{height: 20, width:20}} />
            </Link> */}
          </div>
        </div>
      )}
       {/* Desktop Navigation - visible on md and larger screens */}
      <div className="desktop-nav d-none d-md-flex flex-md-row gap-3 gap-md-4 md-mx-3 pt-2 mt-1 pb-2 align-items-start md-align-items-center" >
        {navItems.map((item) => {
            return (
              <div
                key={item.label}
                className=" nav-item d-flex align-items-center  fw-medium "
                id=""
                style={{ cursor: "pointer", position: "relative" }}
              >
                <NavLink
                    to={`/user/${item.label === 'Deep Dive' ? 'AssistantChat' : item.label}`}
                    className={({ isActive }) => (isActive ? "nav-active text-white" : "")}
                    id="link_tags"
                >
                  {item.label}
                </NavLink>

              </div>
            );
        })}
      </div>
      
       {/* Mobile Navigation - visible on small screens */}
      <div className="mobile-bottom-nav d-flex d-md-none px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={`/user/${item.label === 'Deep Dive' ? 'AssistantChat' : item.label }`}
            className={({ isActive }) =>
              `mobile-nav-link d-flex align-items-center justify-content-center ${isActive ? "active" : ""}`
            }
            title={item.label}
          >
            <span className="nav-icon">{item.icon}</span>
          </NavLink>
        ))}
      </div>

    </header>
  );
}

export default Header;
