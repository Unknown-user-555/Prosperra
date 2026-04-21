import { FC } from "react";

interface BrandLogoProps {
    className?: string;
}

const BrandLogo: FC<BrandLogoProps> = ({ className = "h-8 w-8" }) => {
    return (
        <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <defs>
                <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(157 100% 50%)" />
                    <stop offset="100%" stopColor="hsl(263 84% 52%)" />
                </linearGradient>
            </defs>
            {/* Background shape */}
            <path
                d="M50 5C25.1 5 5 25.1 5 50C5 74.9 25.1 95 50 95C74.9 95 95 74.9 95 50C95 25.1 74.9 5 50 5ZM50 85C30.7 85 15 69.3 15 50C15 30.7 30.7 15 50 15C69.3 15 85 30.7 85 50C85 69.3 69.3 85 50 85Z"
                fill="url(#logo-gradient)"
                fillOpacity="0.1"
            />
            {/* Inner geometric mark - upward pointing seed/diamond hybrid */}
            <path
                d="M50 25L70 50L50 75L30 50L50 25Z"
                fill="url(#logo-gradient)"
            />
            <path
                d="M50 25L60 40L50 50L40 40L50 25Z"
                fill="white"
                fillOpacity="0.3"
            />
            <circle cx="50" cy="50" r="4" fill="white" fillOpacity="0.8" />
        </svg>
    );
};

export default BrandLogo;
