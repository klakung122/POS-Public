const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState, useRef } from 'react';
import ChoicePopup from './Choicepopup';
import { IoSearch, IoNewspaper, IoClose } from "react-icons/io5";
import { FaConciergeBell, FaPlus, FaMinus, FaShoppingCart } from "react-icons/fa";
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function Index_cus() {
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [menus, setMenus] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const isSearch = searchTerm.trim() !== '';
  const [quantities, setQuantities] = useState({});
  const hasItemsInCart = Object.keys(quantities).length > 0;
  const navigate = useNavigate();
  const [menuWithChoice, setMenuWithChoice] = useState(null); // ใช้เก็บเมนูที่มีตัวเลือก
  const [showChoicePopup, setShowChoicePopup] = useState(false); // เปิด popup
  const [choiceGroups, setChoiceGroups] = useState([]);
  const { order_token } = useParams();
  const [table, setTable] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/table-by-token?token=${order_token}`)
      .then(res => {
        if (!res.ok) throw new Error('ไม่พบโต๊ะหรือโต๊ะถูกปิดไปแล้ว');
        return res.json();
      })
      .then(data => setTable(data))
      .catch(err => setError(err.message));
  }, [order_token]);

  useEffect(() => {
    const fetchChoices = async () => {
      if (!menuWithChoice) return;
      try {
        const res = await axios.get(`${API_BASE}/api/choices/${menuWithChoice.id}`);
        setChoiceGroups(res.data);
      } catch (err) {
        console.error('โหลด choices ล้มเหลว', err);
      }
    };

    fetchChoices();
  }, [menuWithChoice]);

  const handleAddMenu = async (menu) => {
    try {
      const res = await axios.get(`${API_BASE}/api/choices/${menu.id}`);
      const groups = res.data;

      if (groups.length > 0) {
        setMenuWithChoice(menu);
        setShowChoicePopup(true);
      } else {
        increaseQty(menu.id); // ไม่มีตัวเลือก → เพิ่มเลย
      }
    } catch (err) {
      console.error('Error checking choice groups:', err);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const increaseQty = (menuId) => {
    setQuantities(prev => ({
      ...prev,
      [menuId]: (prev[menuId] || 0) + 1
    }));
  };

  const decreaseQty = (menuId) => {
    setQuantities(prev => {
      const current = prev[menuId] || 0;
      if (current <= 1) {
        const newState = { ...prev };
        delete newState[menuId];
        return newState;
      }
      return {
        ...prev,
        [menuId]: current - 1
      };
    });
  };

  const filteredMenus = isSearch
    ? menus.filter(menu =>
      menu.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : menus.filter(menu =>
      activeCategory === 'All' ? true : menu.category_name === activeCategory
    );

  const noMenusAtAll = menus.length === 0;
  const noResults = isSearch && filteredMenus.length === 0;
  const noCategoryResults = !isSearch && filteredMenus.length === 0;

  useEffect(() => {
    setSearchTerm('');
  }, [activeCategory]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/categories`);
        const categoryNames = res.data.map(cat => cat.name);
        setCategories(['All', ...categoryNames]);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchMenus = async () => {
      const res = await axios.get(`${API_BASE}/api/menus`);
      setMenus(res.data);
    };
    fetchMenus();
  }, []);

  return (
    <div>
      {error ? (
        <div className="no-data-message">⛔ {error}</div>
      ) : !table ? (
        <div className='loading-message'>กำลังโหลด...</div>
      ) : (

        <>
          <main>
            <div className="header">
              <div className="header-ul">
                <span>โต๊ะ : {table.table_name}</span>
                <div className="btn-con">
                  <FaConciergeBell className='ul-i' />
                  <IoNewspaper className='ul-i' />
                </div>
              </div>
              <span>Food</span>
              <div className="search">
                <IoSearch />
                <input
                  type="text"
                  placeholder="ค้นหา..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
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
              <span className='sub-head'>
                {searchTerm ? `ค้นหา: "${searchTerm}"` : activeCategory}
              </span>

              {noMenusAtAll ? (
                <div className="no-data-message">
                  <span>ไม่มีข้อมูลเมนูในระบบ</span>
                </div>
              ) : noResults ? (
                <div className="no-data-message">
                  <span>ไม่พบเมนูที่ค้นหา</span>
                </div>
              ) : noCategoryResults ? (
                <div className="no-data-message">
                  <span>ไม่มีเมนูในหมวดนี้</span>
                </div>
              ) : (
                filteredMenus.map(menu => (
                  <React.Fragment key={menu.id}>
                    <div className="pop-menus">
                      <img
                        src={menu.image_url
                          ? `${API_BASE}/uploads/${menu.image_url}`
                          : `${API_BASE}/uploads/noimage.jpeg`}
                        alt=""
                      />
                      <div className="menus-span">
                        <span>{menu.name}</span>
                        <span>{parseFloat(menu.price) > 0 &&
                          `${parseFloat(menu.price) % 1 === 0
                            ? parseInt(menu.price)
                            : parseFloat(menu.price).toFixed(2)}`
                        } บาท</span>
                      </div>
                      <div className="add-menu">
                        {quantities[menu.id] ? (
                          <>
                            <FaMinus className='minus' onClick={() => decreaseQty(menu.id)} />
                            <span>{quantities[menu.id]}</span>
                            <FaPlus className='plus' onClick={() => increaseQty(menu.id)} />
                          </>
                        ) : (
                          <FaPlus className='plus' onClick={() => handleAddMenu(menu)} />
                        )}
                      </div>
                    </div>
                    <div className="line-pop" />
                  </React.Fragment>
                ))
              )}
            </div>

            {showChoicePopup && menuWithChoice && (
              <ChoicePopup
                menu={menuWithChoice}
                choiceGroups={choiceGroups}
                onClose={() => setShowChoicePopup(false)}
                apiBase={API_BASE}
                handleAddMenu={handleAddMenu}
              />
            )}

            {hasItemsInCart && (
              <div className="cart-popup" onClick={() => handleNavigate('/customer/cart')}>
                <FaShoppingCart />
                <span>{Object.keys(quantities).length}</span>
              </div>
            )}
          </main >
        </>
      )}
    </div>
  )
}

export default Index_cus