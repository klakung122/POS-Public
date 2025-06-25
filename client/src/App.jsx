import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Dashboard from './pages/admin/dashboard/Dashboard';
import Menus from './pages/admin/menus/Menus';
import Orders from './pages/admin/orders/Orders';
import History from './pages/admin/History';
import AnalyticPage from './pages/admin/AnalyticPage';
import Setting from './pages/admin/setting/Setting';
import Login from './pages/admin/Login';
import './styles/App.css'

function AppWrapper() {
  const location = useLocation();

  useEffect(() => {
    document.body.style.backgroundColor =
      location.pathname.startsWith('/admin') ? '#F5F5F5' : '';
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/admin" element={<Dashboard />} />
      <Route path="/admin/menus" element={<Menus />} />
      <Route path="/admin/orders" element={<Orders />} />
      <Route path="/admin/history" element={<History />} />
      <Route path="/admin/analytic" element={<AnalyticPage />} />
      <Route path="/admin/setting" element={<Setting />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  );
}

export default App;