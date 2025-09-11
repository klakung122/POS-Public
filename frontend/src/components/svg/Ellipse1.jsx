import React from 'react'

function Ellipse1({ className }) {
    return (
        <svg width="1030" height="815" viewBox="0 0 1030 815" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
            <g filter="url(#filter0_f_118_351)">
                <circle cx="290.5" cy="739.5" r="189.5" fill="#0032FF" />
            </g>
            <defs>
                <filter
                    id="filter0_f_118_351"
                    x="-449"
                    y="0"
                    width="1479"
                    height="1479"
                    filterUnits="userSpaceOnUse"
                    colorInterpolationFilters="sRGB"
                >
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                    <feGaussianBlur stdDeviation="275" result="effect1_foregroundBlur_118_351" />
                </filter>
            </defs>
        </svg>
    )
}

export default Ellipse1