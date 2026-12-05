export function PageTitle({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow: string;
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#2563eb]">
                    {eyebrow}
                </span>
                <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[#0f172a] md:text-3xl">
                    {title}
                </h1>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    {description}
                </p>
            </div>
            <div className="flex flex-wrap gap-3">{action}</div>
        </div>
    );
}
