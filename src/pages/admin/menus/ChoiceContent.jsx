import React, { useState } from 'react'
import { FaPlus, FaSearch, FaPen, FaTrash } from 'react-icons/fa'
import { FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";

function ChoiceContent() {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const [menuData, setMenuData] = useState([
        { name: 'ข้าวผัด', price: '50฿', available: true },
        { name: 'ข้าวผัด', price: '50฿', available: true }
    ]);

    const handleToggle = (index) => {
        const updatedMenuData = [...menuData];
        updatedMenuData[index].available = !updatedMenuData[index].available;
        setMenuData(updatedMenuData);
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>หมวดหมู่</span>
                    <div className="btn-con">
                        <button className='btn-sh'><FaSearch /></button>
                        <button className='btn-ps'><FaPlus />เพิ่มหมวดหมู่</button>
                    </div>
                </div>
                <div className='no-select'>
                    <div className='menutitle ch'>
                        <div onClick={toggleDropdown} className="menuti-con">
                            <span className='arrow'>
                                {isOpen ? <FaCaretUp className='me-i' /> : <FaCaretDown className='me-i' />}
                            </span>
                            <span>เมนูประจำร้าน</span>
                        </div>
                        <div className="btn-con ch">
                            <button className='btn-pen'><FaPen /></button>
                            <div className="line-hi"></div>
                            <button className='btn-de'><FaTrash /></button>
                        </div>
                    </div>
                    {isOpen && (
                        <div className='menuitems'>
                            <div>
                                <table className="menutable">
                                    <tbody>
                                        {menuData.map((item, index) => (
                                            <tr key={index}>
                                                <td>{item.name}</td>
                                                <td>+ {item.price}</td>
                                                <td>
                                                    <label className="switch ch">
                                                        <input
                                                            type="checkbox"
                                                            checked={item.available}
                                                            onChange={() => handleToggle(index)}
                                                        />
                                                        <span className="slider ch"></span>
                                                    </label>
                                                </td>
                                                <td>
                                                    <FaAngleRight className='me-i' />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                            </div>
                        </div>
                    )
                    }
                </div>
            </div>
        </>
    )
}

export default ChoiceContent