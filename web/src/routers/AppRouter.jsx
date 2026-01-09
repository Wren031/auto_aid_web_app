import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Reports from "../pages/Reports";
import About from "../pages/About";
import Settings from "../pages/Settings";

import MechanicPage from "../features/mechanic/pages/MechanicsPage";
import AddMechanicPage from "../features/mechanic/pages/AddMechanicPage";
import ServicesPage from "../features/services/page/ServicesPage";
import ClientPage from "../features/clients/page/ClientPage";
import ViewMechanicPage from "../features/mechanic/pages/ViewMechanicPage";
import EditMechanicPage from "../features/mechanic/pages/EditMechanicPage";
import Events from "../pages/Events";
import Transaction from "../pages/Transaction";
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 🔴 HARD REDIRECT — FIXES /Mechanic ERROR */}
        <Route path="/Mechanic" element={<Navigate to="/mechanics" replace />} />

        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Home />} />
          <Route path="clients" element={<ClientPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="reports" element={<Reports />} />
          <Route path="about" element={<About />} />
          <Route path="events" element={<Events />} />

          {/* ✅ REAL ROUTES */}
          <Route path="mechanics" element={<MechanicPage />} />
          <Route path="mechanics/add" element={<AddMechanicPage />} />

          <Route path="/mechanics/:id/view" element={<ViewMechanicPage />} />
          <Route path="/mechanics/:id/edit" element={<EditMechanicPage />} />


          <Route path="settings" element={<Settings />} />
          <Route path="transaction" element={<Transaction />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
