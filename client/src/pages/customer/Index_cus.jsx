const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState } from 'react';
import ChoicePopup from './ChoicePopup.jsx';
import { FaPlus, FaMinus, FaShoppingCart } from 'react-icons/fa';
import axios from 'axios';
import { socket } from '../../socket.js';
import { useNavigate, useParams } from 'react-router-dom';
import Head_cus from './Head_cus';

function Index_cus() {
  const [categories, setCategories] = useState([{ id: 'all', name: 'All', sort_order: -1 }]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [menus, setMenus] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const isSearch = searchTerm.trim() !== '';
  const [cartItemsFromDB, setCartItemsFromDB] = useState([]);
  const navigate = useNavigate();
  const [menuWithChoice, setMenuWithChoice] = useState(null);
  const [showChoicePopup, setShowChoicePopup] = useState(false);
  const [choiceGroups, setChoiceGroups] = useState([]);
  const { order_token } = useParams();
  const [table, setTable] = useState(null);
  const [error, setError] = useState('');
  const [buffetEnabled, setBuffetEnabled] = useState(false);
  const [buffetMenus, setBuffetMenus] = useState([]);
  const [buffets, setBuffets] = useState([]);
  const [lang, setLang] = useState(() => sessionStorage.getItem('pos_lang') || 'th');

  const [info, setInfo] = useState({ name: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/settings/restaurant-info`);
        setInfo(res.data);
      } catch {
        setInfo({ name: '' });
      }
    };
    fetchData();
    socket.on('restaurant_info_updated', fetchData);
    return () => socket.off('restaurant_info_updated', fetchData);
  }, []);

  useEffect(() => { sessionStorage.setItem('pos_lang', lang); }, [lang]);

  useEffect(() => {
    axios.get(`${API_BASE}/api/settings/buffet`)
      .then(res => setBuffetEnabled(res.data.status === 1));
  }, []);

  useEffect(() => {
    if (!buffetEnabled || !table) return;
    axios.get(`${API_BASE}/api/buffets/menus?table_id=${table.id}&lang=${lang}`)
      .then(res => {
        const ms = res.data.map(menu => ({
          ...menu,
          id: menu.menu_id,
          is_buffet_included: menu.is_buffet_included,
        }));
        setBuffetMenus(ms);
      });
  }, [buffetEnabled, table, lang]);

  useEffect(() => {
    if (buffetEnabled && table) {
      axios.get(`${API_BASE}/api/bill-buffets?table_id=${table.id}`)
        .then(res => setBuffets(res.data));
    }
  }, [buffetEnabled, table]);

  const getUniqueCartCount = () => {
    const uniqueSet = new Set();
    cartItemsFromDB.forEach(item => {
      const choiceIds = (item.choices || []).map(c => c.id).sort((a, b) => a - b);
      uniqueSet.add(`${item.menu_id}_${choiceIds.join(',')}`);
    });
    return uniqueSet.size;
  };

  const updateCart = async () => {
    const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
    setCartItemsFromDB(res.data);
  };

  const increaseQty = async (menu) => { await handleAddMenu(menu); };

  const handleAddMenu = async (menu) => {
    const res = await axios.get(`${API_BASE}/api/choices/${menu.id}`);
    if (res.data.length > 0) {
      setMenuWithChoice(menu);
      setChoiceGroups(res.data);
      setShowChoicePopup(true);
    } else {
      await addToCart(menu, [], '');
      await updateCart();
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
    const fetchTable = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/table-by-token`, { params: { token: order_token } });
        setTable(res.data);
      } catch (err) {
        const msg = err.response?.data?.error || 'ไม่พบโต๊ะหรือโต๊ะถูกปิดไปแล้ว';
        setError(msg);
      }
    };
    fetchTable();
    socket.on('tables:update', fetchTable);
    return () => { socket.off('tables:update', fetchTable); };
  }, [order_token]);

  useEffect(() => {
    const fetchChoices = async () => {
      if (!menuWithChoice) return;
      try {
        const res = await axios.get(`${API_BASE}/api/choices/${menuWithChoice.id}?lang=${lang}`);
        setChoiceGroups(res.data);
      } catch (err) {
        console.error('โหลด choices ล้มเหลว', err);
      }
    };
    fetchChoices();
  }, [menuWithChoice]);

  const addToCart = async (menu, selectedChoices, note = '') => {
    const isBuffet = buffetEnabled && menu.is_buffet_included === 1;
    const price = isBuffet ? 0 : parseFloat(menu.price) || 0;
    try {
      await axios.post(`${API_BASE}/api/cart/add`, {
        table_id: table.id,
        menu_id: menu.id,
        quantity: 1,
        note,
        choices: selectedChoices.map(choice => choice.id),
        price,
      });
    } catch (err) {
      console.error('❌ เพิ่มเข้า backend ไม่สำเร็จ:', err);
    }
  };

  const handleNavigate = (path) => { navigate(path); };

  const decreaseQty = async (menu) => {
    const item = cartItemsFromDB.find(ci => ci.menu_id === menu.id);
    if (!item) return;
    try {
      await axios.post(`${API_BASE}/api/cart/decrease`, { cart_item_id: item.cart_item_id });
      const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
      setCartItemsFromDB(res.data);
    } catch (err) {
      console.error('ลดจำนวนไม่สำเร็จ:', err);
    }
  };

  // reset search เมื่อเปลี่ยนหมวด
  useEffect(() => { setSearchTerm(''); }, [activeCategory]);

  const allLabel = {
    th: 'ทั้งหมด', en: 'All', zh: '全部', ja: 'すべて', ko: '전체', fr: 'Tous',
    de: 'Alle', ru: 'Все', es: 'Todo', vi: 'Tất cả',
  };

  const currencyLabelByLang = { th: 'บาท', default: 'Baht' };

  // โหลดหมวด + sort ตาม sort_order (All นำหน้า)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/categories?lang=${lang}`);
        const sorted = [...res.data].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        setCategories([{ id: 'all', name: allLabel[lang] || allLabel['en'], sort_order: -1 }, ...sorted]);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, [lang]);

  useEffect(() => {
    const fetchMenus = async () => {
      const res = await axios.get(`${API_BASE}/api/menus/customer?lang=${lang}`);
      setMenus(res.data);
    };
    fetchMenus();
  }, [lang]);

  const openChoicePopup = async (menu) => {
    try {
      const res = await axios.get(`${API_BASE}/api/choices/${menu.id}`);
      setMenuWithChoice(menu);
      setChoiceGroups(res.data);
      setShowChoicePopup(true);
    } catch (err) {
      console.error('โหลดตัวเลือกไม่สำเร็จ', err);
    }
  };

  const getMenuQuantity = (menuId) =>
    cartItemsFromDB.filter(item => item.menu_id === menuId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const NavBar = () => (
    <div className="nav">
      {categories.map((cat) => (
        <div
          key={cat.id}
          className={`nav-cat ${activeCategory === cat.id ? 'active-cat' : ''}`}
          onClick={() => setActiveCategory(cat.id)}
        >
          <span>{cat.name}</span>
          {activeCategory === cat.id && <div className="line-nav" />}
        </div>
      ))}
    </div>
  );

  const MenuRow = ({ menu, isBuffetMode }) => (
    <div key={menu.id}>
      <div className="pop-menus no-select" onClick={() => openChoicePopup(menu)}>
        <img
          src={menu.image_url ? `${API_BASE}/uploads/${menu.image_url}` : `${API_BASE}/uploads/noimage.jpeg`}
          alt=""
        />
        <div className="menus-span">
          <span className="menu-name">{menu.name}</span>
          <span>
            {isBuffetMode
              ? (menu.is_buffet_included === 1
                ? `0 ${currencyLabelByLang[lang] || currencyLabelByLang.default}`
                : ((parseFloat(menu.price) % 1 === 0 ? parseInt(menu.price) : parseFloat(menu.price).toFixed(2))
                  + ` ${currencyLabelByLang[lang] || currencyLabelByLang.default}`))
              : (parseFloat(menu.price) > 0
                ? `${(parseFloat(menu.price) % 1 === 0 ? parseInt(menu.price) : parseFloat(menu.price).toFixed(2))} ${currencyLabelByLang[lang] || currencyLabelByLang.default}`
                : `0 ${currencyLabelByLang[lang] || currencyLabelByLang.default}`)}
          </span>
        </div>
        <div className="add-menu no-select">
          {getMenuQuantity(menu.id) > 0 ? (
            <>
              <FaMinus
                className="minus"
                onClick={(e) => { e.stopPropagation(); decreaseQty(menu); }}
              />
              <span>{getMenuQuantity(menu.id)}</span>
              <FaPlus
                className="plus"
                onClick={(e) => { e.stopPropagation(); increaseQty(menu); }}
              />
            </>
          ) : (
            <FaPlus
              className="plus"
              onClick={(e) => { e.stopPropagation(); increaseQty(menu); }}
            />
          )}
        </div>
      </div>
      <div className="line-pop" />
    </div>
  );

  // ===== Render (แยกหมวด + sub-head ชื่อหมวด + เรียงหมวด) =====
  const renderSections = ({ list, isBuffetMode }) => {
    const catsSorted = categories
      .filter(c => c.id !== 'all')
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

    // helper: filter ตาม search + activeCategory
    const matchSearch = (m) =>
      !isSearch || m.name.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeCategory === 'all') {
      // โหมด "ทั้งหมด" ⇒ แยกเป็นหมวด ๆ และโชว์เฉพาะหมวดที่มีเมนู
      const sections = catsSorted.map(cat => {
        const items = list.filter(m => m.category_id === cat.id && matchSearch(m));
        if (!items.length) return null;
        return (
          <div key={`sec-${cat.id}`}>
            <span className="sub-head">{cat.name}</span>
            {items.map(m => <MenuRow key={m.id} menu={m} isBuffetMode={isBuffetMode} />)}
          </div>
        );
      }).filter(Boolean);

      if (list.length === 0) {
        return (
          <>
            <span className="sub-head">{isSearch ? `ค้นหา: "${searchTerm}"` : (info.name || 'Food')}</span>
            <div className="no-data-message"><span>ไม่มีข้อมูลเมนูในระบบ</span></div>
          </>
        );
      }

      // ถ้ามี search แต่ไม่มีผลลัพธ์ในทุกหมวด
      if (isSearch && sections.length === 0) {
        return (
          <>
            <span className="sub-head">{`ค้นหา: "${searchTerm}"`}</span>
            <div className="no-data-message"><span>ไม่พบเมนูที่ค้นหา</span></div>
          </>
        );
      }

      return sections;
    } else {
      // โหมดเลือกหมวดเดียว ⇒ sub-head เป็นชื่อหมวดนั้น
      const currentCat = categories.find(c => c.id === activeCategory);
      const items = list.filter(m =>
        m.category_id === activeCategory && matchSearch(m)
      );

      return (
        <>
          <span className="sub-head">{currentCat?.name || ''}</span>
          {list.length === 0 ? (
            <div className="no-data-message"><span>ไม่มีข้อมูลเมนูในระบบ</span></div>
          ) : items.length === 0 ? (
            <div className="no-data-message">
              <span>{isSearch ? 'ไม่พบเมนูที่ค้นหา' : 'ไม่มีเมนูในหมวดนี้'}</span>
            </div>
          ) : (
            items.map(m => <MenuRow key={m.id} menu={m} isBuffetMode={isBuffetMode} />)
          )}
        </>
      );
    }
  };

  return (
    <div>
      {error ? (
        <div className="no-data-message"><span>⛔ {error}</span></div>
      ) : !table ? (
        <div className="loading-message">Loading...</div>
      ) : (
        <>
          <main>
            <Head_cus
              table={table}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              order_token={order_token}
              label={(info.name || 'Food')}
              showBack={false}
              lang={lang}
              setLang={setLang}
            />

            <NavBar />

            <div className="menu-con">
              {buffetEnabled
                ? renderSections({ list: buffetMenus, isBuffetMode: true })
                : renderSections({ list: menus, isBuffetMode: false })
              }
            </div>

            {showChoicePopup && menuWithChoice && (
              <ChoicePopup
                menu={menuWithChoice}
                choiceGroups={choiceGroups}
                onClose={() => setShowChoicePopup(false)}
                onConfirm={async (selectedChoices, note) => {
                  await addToCart(menuWithChoice, selectedChoices, note);
                  await updateCart();
                }}
                apiBase={API_BASE}
                buffetEnabled={buffetEnabled}
                lang={lang}
              />
            )}

            <div
              className={`cart-popup ${cartItemsFromDB.length > 0 ? 'show' : 'hide'}`}
              onClick={() => handleNavigate('cart')}
            >
              <FaShoppingCart />
              <span>{getUniqueCartCount()}</span>
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default Index_cus;