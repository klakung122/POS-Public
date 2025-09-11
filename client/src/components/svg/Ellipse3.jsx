import React from 'react'

function Ellipse3({ className }) {
    return (
        <>
            <svg width="725" height="713" viewBox="0 0 725 713" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
                <g filter="url(#filter0_f_120_379)">
                    <circle cx="-14.5" cy="-26.5" r="189.5" fill="#FFBB00" />
                </g>
                <defs>
                    <filter
                        id="filter0_f_120_379"
                        x="-754"
                        y="-766"
                        width="1479"
                        height="1479"
                        filterUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                    >
                        <feFlood floodOpacity="0" result="BackgroundImageFix" />
                        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                        <feGaussianBlur stdDeviation="275" result="effect1_foregroundBlur_120_379" />
                    </filter>
                </defs>
            </svg>
        </>
    )
}

export default Ellipse3