import './Analytic.css'
import React, { useState } from 'react'
import LineChart from '../../components/graph/LineChart'
import CurcleChart from '../../components/graph/CurcleChart'
import Vector from '../../components/svg/Vector'
import Table from '../../components/table/Table'
import { FaSortUp } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";

function Analytic() {
    return (
        <>
            <div className="total-con">

                <div className="total">
                    <Vector className='prop-tl' />
                    <div className="title-con tl">
                        <div className="span-tl">
                            <span className='sub-head'>Total Income</span>
                            <span>Total revenue from all transactions</span>
                        </div>
                        <div className="btn-con">
                            <button className='btn-edit'><BsThreeDotsVertical /></button>
                        </div>
                    </div>
                    <div className="main-tl tl">
                        <div className="span-tl">
                            <span className='title-tl'>10,000 ฿</span>
                            <span>Today</span>
                        </div>
                        <div className="percent">
                            <FaSortUp />
                            <span>6,97%</span>
                        </div>
                    </div>
                </div>

                <div className="total">
                    <Vector className='prop-tl' />
                    <div className="title-con tl">
                        <div className="span-tl">
                            <span className='sub-head'>Total Order</span>
                            <span>Total number of orders</span>
                        </div>
                        <div className="btn-con">
                            <button className='btn-edit'><BsThreeDotsVertical /></button>
                        </div>
                    </div>
                    <div className="main-tl tl">
                        <div className="span-tl">
                            <span className='title-tl'>2,000 Orders</span>
                            <span>Today</span>
                        </div>
                        <div className="percent">
                            <FaSortUp />
                            <span>6,97%</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="graph-con">
                <div className="chart">
                    <div className="title-gh">
                        <div className="span-gh">
                            <span className='sub-head'>Overview</span>
                            <span>Revenue</span>
                        </div>
                        <div className="btn-con">
                            <button className='btn-edit'><BsThreeDotsVertical /></button>
                            <button className='btn-full'><AiOutlineFullscreen /></button>
                        </div>
                    </div>
                    <div className="linechart">
                        <LineChart />
                    </div>
                </div>
                <div className="curcle">
                    <div className="title-ce">
                        <div className="span-ce">
                            <span className='sub-head'>Sales Source</span>
                            <span>Origin of sales transactions.</span>
                        </div>
                        <div className="btn-con">
                            <button className='btn-edit'><BsThreeDotsVertical /></button>
                            <button className='btn-full'><AiOutlineFullscreen /></button>
                        </div>
                    </div>
                    <div className="main-ce">
                        <div className="span-ce">
                            <span className='ce-ti'>10,000 ฿</span>
                            <span>Today</span>
                        </div>
                        <div className="percent">
                            <FaSortUp />
                            <span>6,97%</span>
                        </div>
                    </div>
                    <div className="curclechart">
                        <CurcleChart />
                    </div>
                </div>
            </div>
        </>
    )
}

export default Analytic