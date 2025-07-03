const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import AddChoice from './AddChoice';
import SearchSlide from '../../../components/searchslide/SearchSlide';
import { FaPlus, FaPen, FaTrash } from 'react-icons/fa'
import { FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";

function ChoiceContent() {
    const [isAdding, setIsAdding] = useState(false);
    const [editChoiceGroup, setEditChoiceGroup] = useState(null);
    const [choiceGroups, setChoiceGroups] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>ช้อยส์</span>
                    <div className="btn-con">
                        <SearchSlide onSearchChange={(value) => setSearchTerm(value)} />
                        <button className='btn-ps' onClick={() => {
                            setEditChoiceGroup(null);
                            setIsAdding(true);
                        }}><FaPlus />เพิ่มตัวเลือก</button>
                    </div>
                </div>

                <Choice
                    choiceGroups={choiceGroups}
                    setChoiceGroups={setChoiceGroups}
                    onEditGroup={(group) => {
                        setEditChoiceGroup(group);
                        setIsAdding(true);
                    }}
                    searchTerm={searchTerm}
                />
            </div>

            {isAdding && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <AddChoice onBack={() => {
                            setIsAdding(false);
                            setEditChoiceGroup(null);
                        }}
                            editData={editChoiceGroup} />
                    </div>
                </div>
            )}
        </>
    )
}

function Choice({ choiceGroups, setChoiceGroups, onEditGroup, searchTerm }) {
    const [openIndexes, setOpenIndexes] = useState([]);

    useEffect(() => {
        const fetchChoices = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/choices`);
                const data = await res.json();
                setChoiceGroups(data);
            } catch (err) {
                console.error('❌ โหลดช้อยส์ล้มเหลว:', err);
            }
        };

        fetchChoices();
    }, [setChoiceGroups]);

    const toggleDropdown = (index) => {
        if (openIndexes.includes(index)) {
            setOpenIndexes(openIndexes.filter(i => i !== index));
        } else {
            setOpenIndexes([...openIndexes, index]);
        }
    };

    const handleToggle = async (groupIndex, itemIndex) => {
        const updatedGroups = [...choiceGroups];
        const item = updatedGroups[groupIndex].choices[itemIndex];

        try {
            const res = await fetch(`${API_BASE}/api/choices/${item.id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ available: !item.available }),
            });

            if (!res.ok) throw new Error('Update failed');

            item.available = !item.available;
            setChoiceGroups(updatedGroups);
        } catch (err) {
            console.error('❌ เปลี่ยนสถานะไม่สำเร็จ:', err);
        }
    };

    const handleDeleteGroup = async (groupId) => {
        if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบกลุ่มนี้?')) return;

        try {
            const res = await fetch(`${API_BASE}/api/choices/${groupId}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('ลบไม่สำเร็จ');

            setChoiceGroups(prev => prev.filter(group => group.id !== groupId));
        } catch (err) {
            console.error('❌ ลบกลุ่มไม่สำเร็จ:', err);
        }
    };

    const hasData = choiceGroups.length > 0;
    const filteredGroups = choiceGroups.filter(group => {
        const term = searchTerm.toLowerCase();
        const groupNameMatch = group.name.toLowerCase().includes(term);
        const anyChoiceMatch = group.choices.some(choice =>
            choice.label.toLowerCase().includes(term)
        );
        return groupNameMatch || anyChoiceMatch;
    });

    return (
        <>
            {!hasData ? (
                <div className="no-data-message">
                    <div className="line" />
                    <span>ยังไม่มีตัวเลือกหรือกลุ่มตัวเลือก</span>
                </div>
            ) : filteredGroups.length === 0 ? (
                <div className="no-data-message">
                    <div className="line" />
                    <span>ไม่พบข้อมูลที่ค้นหา</span>
                </div>
            ) : (
                filteredGroups.map((group, groupIndex) => (
                    <div className='no-select' key={group.id}>
                        <div className='menutitle ch'>
                            <div onClick={() => toggleDropdown(groupIndex)} className="menuti-con">
                                <span className='arrow'>
                                    {openIndexes.includes(groupIndex) ? <FaCaretUp className='me-i' /> : <FaCaretDown className='me-i' />}
                                </span>
                                <span>{group.name}</span>
                            </div>
                            <div className="btn-con ch">
                                <button className='btn-pen' onClick={() => onEditGroup(group)}><FaPen /></button>
                                <div className="line-hi"></div>
                                <button className='btn-de' onClick={() => handleDeleteGroup(group.id)}><FaTrash /></button>
                            </div>
                        </div>

                        {openIndexes.includes(groupIndex) && (
                            <div className='menuitems'>
                                <table className="menutable">
                                    <tbody>
                                        {group.choices.map((item, index) => (
                                            <tr key={item.id}>
                                                <td>{item.label}</td>
                                                <td>+ {item.extra_price || 0}฿</td>
                                                <td>
                                                    <label className="switch ch">
                                                        <input
                                                            type="checkbox"
                                                            checked={item.available}
                                                            onChange={() => handleToggle(groupIndex, index)}
                                                        />
                                                        <span className="slider ch"></span>
                                                    </label>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ))
            )}
        </>
    );
}

export default ChoiceContent