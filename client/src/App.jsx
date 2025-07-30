import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Dashboard from './pages/admin/dashboard/Dashboard';
import Menus from './pages/admin/menus/Menus';
import Orders from './pages/admin/orders/Orders';
import FullDoingContent from './pages/admin/orders/FullDoingContent';
import History from './pages/admin/history/History';
import AnalyticPage from './pages/admin/AnalyticPage';
import Setting from './pages/admin/setting/Setting';
import Login from './pages/admin/Login';
import PrivateRoute from './PrivateRoute';
import Index_cus from './pages/customer/Index_cus';
import Cart_cus from './pages/customer/Cart_cus';
import Indexlayout from './pages/customer/Indexlayout';
import Order_cus from './pages/customer/Order_cus';
import BillPrint from './components/print/BillPrint';
import QrPrint from './components/print/QrPrint';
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
      <Route path="/admin" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/admin/menus" element={<PrivateRoute><Menus /></PrivateRoute>} />
      <Route path="/admin/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
      <Route path="/admin/orders/full" element={<PrivateRoute><FullDoingContent /></PrivateRoute>} />
      <Route path="/admin/history" element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/admin/analytic" element={<PrivateRoute><AnalyticPage /></PrivateRoute>} />
      <Route path="/admin/setting" element={<PrivateRoute><Setting /></PrivateRoute>} />
      <Route path="/order/:order_token" element={<Indexlayout />}>
        <Route index element={<Index_cus />} />
        <Route path="cart" element={<Cart_cus />} />
        <Route path='history' element={<Order_cus />} />
      </Route>
      <Route path="/print-bill/:bill_id" element={<BillPrint />} />
      <Route path="/print-qr/:order_token" element={<QrPrint />} />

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