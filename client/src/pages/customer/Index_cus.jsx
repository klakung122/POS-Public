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
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();
  const [menuWithChoice, setMenuWithChoice] = useState(null); // ใช้เก็บเมนูที่มีตัวเลือก
  const [showChoicePopup, setShowChoicePopup] = useState(false); // เปิด popup
  const [choiceGroups, setChoiceGroups] = useState([]);
  const { order_token } = useParams();
  const [table, setTable] = useState(null);
  const [error, setError] = useState('');
  const [cartItemsFromDB, setCartItemsFromDB] = useState([]);

  const getUniqueCartCount = () => {
    const uniqueSet = new Set();

    cartItemsFromDB.forEach(item => {
      const menuId = item.menu_id;
      const choiceIds = (item.choices || []).map(c => c.id).sort((a, b) => a - b); // เรียง choices เพื่อกันลำดับสลับ
      const key = `${menuId}_${choiceIds.join(',')}`;
      uniqueSet.add(key);
    });

    return uniqueSet.size;
  };

  const updateCart = async () => {
    const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
    setCartItemsFromDB(res.data);
  };

  const increaseQty = async (menu) => {
    await handleAddMenu(menu); // เช็กก่อนว่ามี choices แล้วค่อยทำ
  };

  const handleAddMenu = async (menu) => {
    const res = await axios.get(`${API_BASE}/api/choices/${menu.id}`);

    if (res.data.length > 0) {
      setMenuWithChoice(menu);
      setChoiceGroups(res.data);
      setShowChoicePopup(true);
    } else {
      await addToCart(menu, [], '');
      await updateCart(); // ✅ เพิ่มตรงนี้ เพื่อโหลด cart ใหม่จาก backend
    }
  };


  useEffect(() => {
    if (!table) return;
    const fetchCartItems = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
        setCartItemsFromDB(res.data);
      } catch (err) {
        console.error('โหลด cart ไม่สำเร็จ:', err);
      }
    };
    fetchCartItems();
  }, [table]);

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

  const addToCart = async (menu, selectedChoices, note = '') => {
    const newItem = {
      id: Date.now().toString(), // สำหรับ frontend แสดงผล
      menu,
      quantity: 1,
      choices: selectedChoices,
      note,
    };

    // 👉 1. เพิ่มลง state ก่อน (เพื่อให้แสดงผลทันที)
    setCartItems(prev => [...prev, newItem]);

    // 👉 2. เชื่อม API เพื่อบันทึกจริง
    try {
      await axios.post(`${API_BASE}/api/cart/add`, {
        table_id: table.id, // ⬅️ จาก useState ที่โหลดไว้จาก token
        menu_id: menu.id,
        quantity: 1,
        note,
        choices: selectedChoices.map(choice => choice.id), // ส่งเฉพาะ id
      });
      const resCount = await axios.get(`${API_BASE}/api/cart/count/${table.id}`);
    } catch (err) {
      console.error('❌ เพิ่มเข้า backend ไม่สำเร็จ:', err);
      // ❗ Optional: ลบออกจาก state ถ้าอยากให้ตรงกับ backend จริง
    }
  };


  const handleNavigate = (path) => {
    navigate(path);
  };

  const decreaseQty = async (menu) => {
    // หา cart item ที่ตรงกับเมนู (และ choices ถ้ามี)
    const item = cartItemsFromDB.find(ci => ci.menu_id === menu.id);
    if (!item) return;

    try {
      await axios.post(`${API_BASE}/api/cart/decrease`, {
        cart_item_id: item.cart_item_id,
      });
      // โหลด cart ใหม่หลังลด (เพื่อ sync)
      const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
      setCartItemsFromDB(res.data);
    } catch (err) {
      console.error('ลดจำนวนไม่สำเร็จ:', err);
    }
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
  const getMenuQuantity = (menuId) => {
    return cartItemsFromDB
      .filter(item => item.menu_id === menuId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };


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

  const openChoicePopup = async (menu) => {
    try {
      const res = await axios.get(`${API_BASE}/api/choices/${menu.id}`);
      const groups = res.data;
      setMenuWithChoice(menu);
      setChoiceGroups(groups);
      setShowChoicePopup(true);
    } catch (err) {
      console.error('โหลดตัวเลือกไม่สำเร็จ', err);
    }
  };

  return (
    <div>
      {error ? (
        <div className="no-data-message"><span>⛔ {error}</span></div>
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
                  <IoNewspaper className='ul-i' onClick={() => handleNavigate('history')} />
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
                  <div key={menu.id}>
                    <div className="pop-menus" onClick={() => openChoicePopup(menu)}>
                      <img
                        src={menu.image_url
                          ? `${API_BASE}/uploads/${menu.image_url}`
                          : `${API_BASE}/uploads/noimage.jpeg`}
                        alt=""
                      />
                      <div className="menus-span">
                        <span className='menu-name'>{menu.name}</span>
                        <span>{parseFloat(menu.price) > 0 &&
                          `${parseFloat(menu.price) % 1 === 0
                            ? parseInt(menu.price)
                            : parseFloat(menu.price).toFixed(2)}`
                        } บาท</span>
                      </div>
                      <div className="add-menu">
                        {getMenuQuantity(menu.id) > 0 ? (
                          <>
                            <FaMinus
                              className='minus'
                              onClick={(e) => {
                                e.stopPropagation();
                                decreaseQty(menu);
                              }}
                            />
                            <span>{getMenuQuantity(menu.id)}</span>
                            <FaPlus
                              className='plus'
                              onClick={(e) => {
                                e.stopPropagation(); // 🛑 หยุดคลิกทะลุไปที่ pop-menus
                                increaseQty(menu);
                              }}
                            />
                          </>
                        ) : (
                          <FaPlus
                            className='plus'
                            onClick={(e) => {
                              e.stopPropagation(); // 🛑 หยุดคลิกทะลุไปที่ pop-menus
                              increaseQty(menu);
                            }}
                          />
                        )}
                      </div>
                    </div>
                    <div className="line-pop" />
                  </div>
                ))
              )}
            </div>

            {showChoicePopup && menuWithChoice && (
              <ChoicePopup
                menu={menuWithChoice}
                choiceGroups={choiceGroups}
                onClose={() => setShowChoicePopup(false)}
                onConfirm={async (selectedChoices, note) => {
                  await addToCart(menuWithChoice, selectedChoices, note);
                  await updateCart(); // ✅ อัปเดต cart
                }}
                apiBase={API_BASE} // ✅ ส่งเข้าไปตรงนี้
              />
            )}

            <div
              className={`cart-popup ${cartItemsFromDB.length > 0 ? 'show' : 'hide'}`}
              onClick={() => handleNavigate('cart')}
            >
              <FaShoppingCart />
              <span>{getUniqueCartCount()}</span>
            </div>
          </main >
        </>
      )}
    </div>
  )
}

export default Index_cus