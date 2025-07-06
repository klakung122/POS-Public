const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useState } from 'react'
import { IoSearch, IoNewspaper } from "react-icons/io5";
import { FaConciergeBell } from "react-icons/fa";

function Index_cus() {
  const categories = ['All', 'Main', 'Sweet'];

  const [activeCategory, setActiveCategory] = useState('All');

  return (
    <>
      <main>
        <div className="header">
          <div className="header-ul">
            <FaConciergeBell className='ul-i' />
            <IoNewspaper className='ul-i' />
          </div>
          <span>Food</span>
          <div className="search">
            <IoSearch />
            <input type="text" placeholder="ค้นหา..." />
          </div>
        </div>

        <div className="nav">
          {categories.map((cat) => (
            <div
              key={cat}
              className={`nav-cat ${activeCategory === cat ? 'active-cat' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              <span>{cat}</span>
              {activeCategory === cat && <div className="line-nav" />}
            </div>
          ))}
        </div>

        <div className="menu-con">
          <span className='sub-head'>All</span>
          <div className="pop-menus">
            <img src={`${API_BASE}/uploads/noimage.jpeg`} alt="" />
            <div className="menus-span">
              <span>Name</span>
              <span>500 • Bath</span>
            </div>
          </div>
          <div className="line-pop" />
        </div>
      </main>
    </>
  )
}

export default Index_cus