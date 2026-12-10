import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect
                width="40"
                height="40"
                rx="10"
                fill="currentColor"
                fillOpacity="0.14"
            />
            <path
                d="M20 5.5C20 5.5 10 16.5 10 23C10 28.5228 14.4772 33 20 33C25.5228 33 30 28.5228 30 23C30 16.5 20 5.5 20 5.5Z"
                className="fill-primary"
            />
            <path
                d="M14.5 22.5H25.5M14.5 26.5H25.5M20 17.5V29.5"
                stroke="#F0FDFA"
                strokeWidth="1.75"
                strokeLinecap="round"
            />
            <circle cx="20" cy="13.5" r="2" fill="#22D3EE" />
        </svg>
    );
}
