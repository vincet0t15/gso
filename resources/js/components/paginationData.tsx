import type { PaginatedDataResponse } from '@/types/pagination';
import { Link } from '@inertiajs/react';

export default function Pagination({ data }: { data: PaginatedDataResponse<any> }) {
    const links = data?.links ?? [];

    return (
        <div className="mt-4 flex items-center justify-between gap-2">
            <p>
                Showing <strong>{data?.from ?? 0}</strong> to <strong>{data?.to ?? 0}</strong> from Total <strong>{data?.total ?? 0}</strong>
            </p>
            <div className="flex gap-1">
                {links.map((link, index) => (
                    <Link
                        key={index}
                        href={link.url ?? '#'}
                        preserveState
                        preserveScroll
                        className={`rounded border px-3 py-1 text-sm transition-colors ${
                            link.active
                                ? 'bg-primary text-white dark:bg-gray-100 dark:text-black'
                                : 'border-gray-300 bg-white text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                        } ${!link.url ? 'pointer-events-none opacity-50' : ''} `}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ))}
            </div>
        </div>
    );
}
