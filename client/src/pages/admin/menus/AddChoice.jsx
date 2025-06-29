import React, { useState } from 'react'
import { FaAngleLeft, FaMinus, FaPlus } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

function AddChoice({ onBack }) {
    const [choiceMode, setChoiceMode] = useState('one');
    const [maxChoices, setMaxChoices] = useState(1);

    const handleIncrement = () => {
        setMaxChoices(prev => prev + 1);
    };

    const handleDecrement = () => {
        if (maxChoices > 1) {
            setMaxChoices(prev => prev - 1);
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มตัวเลือก</span>
            <form action="">
                <label>ชื่อตัวเลือก</label>
                <input type="text" className='input' />
                <label className="essential no-select">
                    <span>ลูกค้าจำเป็นต้องเลือกไหม</span>
                    <label className="switch ch">
                        <input
                            type="checkbox"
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
                <ChoiceList />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    )
}

function ChoiceItem({ onRemove }) {
    const [label, setLabel] = useState('');
    const [priceMode, setPriceMode] = useState('default');
    const [extraPrice, setExtraPrice] = useState(0.0);

    return (
        <div className="choice-item">
            <div className='head-ch'>
                <input
                    type="text"
                    placeholder="กรอกชื่อช้อยส์"
                    maxLength={100}
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                />
                <button type="button" onClick={onRemove}><IoClose /></button>
            </div>

            <div className='bottom-ch'>
                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name={`price-${label}`}
                        value="default"
                        checked={priceMode === 'default'}
                        onChange={() => setPriceMode('default')}
                    />
                    <span>ราคาเท่าเดิม</span>
                </label>

                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name={`price-${label}`}
                        value="add"
                        checked={priceMode === 'add'}
                        onChange={() => setPriceMode('add')}
                    />
                    <span>ราคาเพิ่มขึ้น</span>
                    <input className='btch-input'
                        type="number"
                        value={extraPrice}
                        onChange={(e) => setExtraPrice(parseFloat(e.target.value))}
                        disabled={priceMode !== 'add'}
                        min={0}
                        step="0.01"
                    />
                    <span>บาท</span>
                </label>
            </div>
        </div>
    );
}

function ChoiceList() {
    const [choices, setChoices] = useState([0]);

    const addChoice = () => {
        setChoices([...choices, Date.now()]);
    };

    const removeChoice = (id) => {
        setChoices(choices.filter((c) => c !== id));
    };

    return (
        <>
            {choices.map((id) => (
                <ChoiceItem key={id} onRemove={() => removeChoice(id)} />
            ))}

            <button
                className='btn-choice'
                type="button"
                onClick={addChoice}
            >
                เพิ่มช้อยส์
            </button>
        </>
    );
}

export default AddChoice