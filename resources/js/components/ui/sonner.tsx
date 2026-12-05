import { useFlashToast } from '@/hooks/use-flash-toast';
import { useAppearance } from '@/hooks/use-appearance';
import {
    AlertTriangle,
    CheckCircle2,
    Info,
    XCircle,
} from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <Sonner
            theme={appearance}
            position="bottom-center"
            offset={24}
            mobileOffset={16}
            gap={10}
            closeButton
            className="toaster group"
            icons={{
                success: <CheckCircle2 size={18} className="text-[#2563eb]" />,
                info: <Info size={18} className="text-[#0f172a]" />,
                warning: <AlertTriangle size={18} className="text-[#b45309]" />,
                error: <XCircle size={18} className="text-[#e11d48]" />,
            }}
            toastOptions={{
                classNames: {
                    toast: 'group !w-[calc(100vw-2rem)] !max-w-sm !rounded-2xl !border-0 !bg-[#e8ecf2] !px-4 !py-3.5 !text-[#0f172a] !shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff]',
                    title: '!text-[13px] !font-bold !text-[#0f172a]',
                    description: '!text-[11px] !leading-relaxed !text-[#475569]',
                    icon: '!shrink-0',
                    closeButton:
                        '!border-0 !bg-[#e8ecf2] !text-[#475569] !shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:!text-[#0f172a]',
                    success: '!border-l-4 !border-l-[#2563eb]',
                    info: '!border-l-4 !border-l-[#0f172a]',
                    warning: '!border-l-4 !border-l-[#b45309]',
                    error: '!border-l-4 !border-l-[#e11d48]',
                    actionButton:
                        '!rounded-full !bg-[#2563eb] !text-xs !font-bold !text-white',
                    cancelButton:
                        '!rounded-full !bg-[#e8ecf2] !text-xs !font-bold !text-[#475569]',
                },
            }}
            style={{ fontFamily: 'var(--font-body)' }}
            {...props}
        />
    );
}

export { Toaster };
