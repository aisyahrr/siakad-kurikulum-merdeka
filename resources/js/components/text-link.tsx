import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type Props = ComponentProps<typeof Link>;

export default function TextLink({
    className = '',
    children,
    ...props
}: Props) {
    return (
        <Link
            className={cn(
                'text-[#2563eb] font-semibold underline decoration-[#c8cfd8] underline-offset-4 transition-colors duration-300 ease-out hover:text-[#1d4ed8] hover:decoration-current',
                className,
            )}
            {...props}
        >
            {children}
        </Link>
    );
}
