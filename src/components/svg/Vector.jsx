import React from 'react'

function Vector({ className }) {
    return (
        <>
            <svg
                className={className}
                width="252"
                height="186"
                viewBox="0 0 252 186"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g filter="url(#filter0_f_15_145)">
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M221.754 -49.3914C240.871 -54.2935 262.452 -65.4829 278.51 -53.9754C295.167 -42.0391 295.421 -17.5428 294.852 2.99142C294.301 22.8384 290.828 44.4012 275.436 56.8725C260.89 68.6578 240.251 64.9323 221.754 62.2183C206.571 59.9906 193.178 53.4233 181.765 43.1287C169.518 32.0811 154.683 19.4586 156.093 2.99142C157.472 -13.1028 175.498 -20.7396 188.097 -30.7908C198.52 -39.1058 208.854 -46.0835 221.754 -49.3914Z"
                        fill="currentColor"
                    />
                </g>
                <defs>
                    <filter
                        id="filter0_f_15_145"
                        x="0"
                        y="-215"
                        width="451"
                        height="436"
                        filterUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                    >
                        <feFlood floodOpacity="0" result="BackgroundImageFix" />
                        <feBlend
                            mode="normal"
                            in="SourceGraphic"
                            in2="BackgroundImageFix"
                            result="shape"
                        />
                        <feGaussianBlur
                            stdDeviation="78"
                            result="effect1_foregroundBlur_15_145"
                        />
                    </filter>
                </defs>
            </svg>
        </>
    )
}

export default Vector