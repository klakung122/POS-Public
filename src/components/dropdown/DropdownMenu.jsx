import './DropdownMenu.css'
import React, { useState } from 'react'
import { FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";

function DropdownMenu() {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const [menuData, setMenuData] = useState([
        { img: '../src/assets/noimage.jpeg', name: 'ข้าวผัด', price: '50฿', available: true },
        { img: '../src/assets/noimage.jpeg', name: 'ข้าวผัด', price: '50฿', available: true }
    ]);

    const handleToggle = (index) => {
        const updatedMenuData = [...menuData];
        updatedMenuData[index].available = !updatedMenuData[index].available;
        setMenuData(updatedMenuData);
    };

    return (
        <div className='no-select'>
            <div onClick={toggleDropdown} className='menutitle'>
                <span className='arrow'>
                    {isOpen ? <FaCaretUp className='me-i' /> : <FaCaretDown className='me-i' />}
                </span>
                <span>เมนูประจำร้าน</span>
            </div>
            {isOpen && (
                <div className='menuitems'>
                    <div>
                        <table className="menutable">
                            <tbody>
                                {menuData.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <img src={item.img} alt={item.name} />
                                            {item.name}
                                        </td>
                                        <td>{item.price}</td>
                                        <td>
                                            <label className="switch">
                                                <input
                                                    type="checkbox"
                                                    checked={item.available}
                                                    onChange={() => handleToggle(index)}
                                                />
                                                <span className="slider"></span>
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
    )
}

export default DropdownMenu