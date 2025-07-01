import React, { useState } from 'react'
import { FaAngleLeft, FaMinus, FaPlus } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

function AddChoice({ onBack }) {
    const [groupName, setGroupName] = useState('');
    const [isRequired, setIsRequired] = useState(false);
    const [choiceMode, setChoiceMode] = useState('one');
    const [maxChoices, setMaxChoices] = useState(1);
    const [choices, setChoices] = useState([
        { id: Date.now(), label: '', priceMode: 'default', extraPrice: 0 },
    ]);

    const handleIncrement = () => {
        setMaxChoices(prev => prev + 1);
    };

    const handleDecrement = () => {
        if (maxChoices > 1) {
            setMaxChoices(prev => prev - 1);
        }
    };

    const handleChoiceChange = (id, updated) => {
        setChoices((prev) =>
            prev.map((c) => (c.id === id ? updated : c))
        );
    };

    const addChoice = () => {
        setChoices([...choices, {
            id: Date.now(),
            label: '',
            priceMode: 'default',
            extraPrice: 0,
        }]);
    };

    const removeChoice = (id) => {
        setChoices(choices.filter((c) => c.id !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            groupName,
            isRequired,
            multipleChoice: choiceMode === 'multiple',
            maxChoices: choiceMode === 'multiple' ? maxChoices : 1,
            choices: choices.map(({ id, ...rest }) => rest)
        };

        try {
            const res = await fetch('http://localhost:5000/api/choices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert('เพิ่มกลุ่มตัวเลือกสำเร็จ');
                onBack();
            } else {
                alert('เกิดข้อผิดพลาด');
            }
            console.log('✅ สร้างสำเร็จ');
            window.location.reload();
        } catch (err) {
            console.error('❌', err);
            alert('เชื่อมต่อไม่ได้');
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มตัวเลือก</span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อตัวเลือก</label>
                <input
                    type="text"
                    className='input'
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                />
                <label className="essential no-select">
                    <span>ลูกค้าจำเป็นต้องเลือกไหม</span>
                    <label className="switch ch">
                        <input
                            type="checkbox"
                            checked={isRequired}
                            onChange={(e) => setIsRequired(e.target.checked)}
                        />
                        <span className="slider ch"></span>
                    </label>
                </label>
                <label>จำนวนช้อยส์ที่เลือกได้</label>

                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name="choiceMode"
                        value="one"
                        checked={choiceMode === 'one'}
                        onChange={() => setChoiceMode('one')}
                    />
                    <div className="radio-span">
                        <span>1 ช้อยส์</span>
                    </div>
                </label>

                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name="choiceMode"
                        value="multiple"
                        checked={choiceMode === 'multiple'}
                        onChange={() => setChoiceMode('multiple')}
                    />
                    <div className="radio-span">
                        <span>มากกว่า 1 แต่ไม่เกิน</span>
                        <button
                            type="button"
                            className='btn-radio'
                            onClick={handleDecrement}
                            disabled={choiceMode !== 'multiple' || maxChoices <= 1}
                        >
                            <FaMinus />
                        </button>
                        <span> {maxChoices} </span>
                        <button
                            type="button"
                            className='btn-radio'
                            onClick={handleIncrement}
                            disabled={choiceMode !== 'multiple'}
                        >
                            <FaPlus />
                        </button>
                    </div>
                </label>

                <label>ช้อยส์</label>
                <ChoiceList
                    choices={choices}
                    onChange={handleChoiceChange}
                    onRemove={removeChoice}
                    onAdd={addChoice}
                />

                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    )
}

function ChoiceItem({ id, data, onChange, onRemove }) {
    const handleLabelChange = (e) => {
        onChange(id, { ...data, label: e.target.value });
    };

    const handlePriceModeChange = (value) => {
        onChange(id, { ...data, priceMode: value });
    };

    const handleExtraPriceChange = (e) => {
        onChange(id, { ...data, extraPrice: parseFloat(e.target.value) || 0 });
    };

    return (
        <div className="choice-item">
            <div className='head-ch'>
                <input
                    type="text"
                    placeholder="กรอกชื่อช้อยส์"
                    maxLength={100}
                    value={data.label}
                    onChange={handleLabelChange}
                />
                <button type="button" onClick={onRemove}><IoClose /></button>
            </div>

            <div className='bottom-ch'>
                <label className='radio-row no-select'>
                    <input
                        type="radio"
                        name={`price-${id}`}
                        value="default"
                        checked={data.priceMode === 'default'}
                        onChange={() => handlePriceModeChange('default')}
                    />
                    <span>ราคาเท่าเดิม</span>
                </label>

                <label className='radio-row no-select'>
                    <input
                        type="radio"
                        name={`price-${id}`}
                        value="add"
                        checked={data.priceMode === 'add'}
                        onChange={() => handlePriceModeChange('add')}
                    />
                    <span>ราคาเพิ่มขึ้น</span>
                    <input
                        className='btch-input'
                        type="number"
                        value={data.extraPrice}
                        onChange={handleExtraPriceChange}
                        disabled={data.priceMode !== 'add'}
                        min={0}
                        step="0.01"
                    />
                    <span>บาท</span>
                </label>
            </div>
        </div>
    );
}

function ChoiceList({ choices, onChange, onRemove, onAdd }) {
    return (
        <>
            {choices.map((choice) => (
                <ChoiceItem
                    key={choice.id}
                    id={choice.id}
                    data={choice}
                    onChange={onChange}
                    onRemove={() => onRemove(choice.id)}
                />
            ))}

            <button
                className='btn-choice'
                type="button"
                onClick={onAdd}
            >
                เพิ่มช้อยส์
            </button>
        </>
    );
}

export default AddChoice