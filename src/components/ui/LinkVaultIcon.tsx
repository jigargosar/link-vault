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
                <linearGradient id="lv-amber" x1="60" y1="120" x2="320" y2="380" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fde68a" />
                    <stop offset="1" stopColor="#f59e0b" />
                </linearGradient>
                <linearGradient id="lv-coral" x1="200" y1="140" x2="460" y2="400" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fb923c" />
                    <stop offset="1" stopColor="#dc2626" />
                </linearGradient>
                <clipPath id="lv-weave" clipPathUnits="userSpaceOnUse">
                    <rect x="212" y="140" width="88" height="104" transform="rotate(-45 256 256)" />
                </clipPath>
            </defs>

            <rect x="44" y="188" width="232" height="116" rx="58"
                fill="none" stroke="url(#lv-amber)" strokeWidth="34"
                transform="rotate(-45 256 256)" />
            <rect x="236" y="208" width="232" height="116" rx="58"
                fill="none" stroke="url(#lv-coral)" strokeWidth="34"
                transform="rotate(-45 256 256)" />
            <rect x="44" y="188" width="232" height="116" rx="58"
                fill="none" stroke="url(#lv-amber)" strokeWidth="34"
                transform="rotate(-45 256 256)"
                clipPath="url(#lv-weave)" />
        </svg>
    )
}

export default LinkVaultIcon
