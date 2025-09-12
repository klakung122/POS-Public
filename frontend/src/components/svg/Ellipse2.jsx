import React from 'react'

function Ellipse2({ className }) {
    return (
        <>
            <svg width="761" height="1024" viewBox="0 0 761 1024" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
                <g filter="url(#filter0_f_118_352)">
                    <circle cx="739.5" cy="352.5" r="189.5" fill="#2D55FB" />
                </g>
                <defs>
                    <filter
                        id="filter0_f_118_352"
                        x="0"
                        y="-387"
                        width="1479"
                        height="1479"
                        filterUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                    >
                        <feFlood floodOpacity="0" result="BackgroundImageFix" />
                        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                        <feGaussianBlur stdDeviation="275" result="effect1_foregroundBlur_118_352" />
                    </filter>
                </defs>
            </svg>
        </>
    )
}

export default Ellipse2