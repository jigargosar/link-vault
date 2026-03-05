type IconSize = 'sm' | 'md' | 'lg'

const sizeMap: Record<IconSize, number> = {
    sm: 24,
    md: 32,
    lg: 48,
}

type Props = {
    size?: IconSize
    className?: string
}

export function LinkVaultIcon({ size = 'md', className }: Props) {
    const px = sizeMap[size]

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            width={px}
            height={px}
            className={className}
        >
            <defs>
                <linearGradient id="lv-g" x1="160" y1="48" x2="352" y2="464" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fde68a" />
                    <stop offset="0.5" stopColor="#f59e0b" />
                    <stop offset="1" stopColor="#d97706" />
                </linearGradient>
                <mask id="lv-keyhole">
                    <rect width="512" height="512" fill="white" />
                    <circle cx="256" cy="220" r="56" fill="black" />
                    <rect x="224" y="220" width="64" height="100" rx="8" fill="black" />
                </mask>
            </defs>

            <path d="M 256 48 C 160 48 80 88 80 88 L 80 264 C 80 384 256 464 256 464 C 256 464 432 384 432 264 L 432 88 C 432 88 352 48 256 48 Z"
                fill="url(#lv-g)" mask="url(#lv-keyhole)" />
        </svg>
    )
}

export default LinkVaultIcon
