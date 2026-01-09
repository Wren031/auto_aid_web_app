import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import TopHeader from "../components/TopHeader";

export default function MainLayout() {
  const [sidebarWidth, setSidebarWidth] = useState(240);

  return (
    <div style={{ display: "flex", width: "100%" }}>
      <Sidebar onToggle={(w) => setSidebarWidth(w)} />

      <div
        style={{
          flex: 1,
          marginLeft: sidebarWidth,
          width: `calc(100% - ${sidebarWidth}px)`,
          padding: "20px",
          transition: "0.3s",
        }}
      >
        <TopHeader />
        <div style={{ marginTop: "20px" }}>
          <Outlet /> 
        </div>
        
      </div>
    </div>
  );
}
