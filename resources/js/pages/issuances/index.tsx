import Heading from '@/components/heading';
import Pagination from '@/components/paginationData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CustomComboBox } from '@/components/CustomComboBox';
import { type BreadcrumbItem } from '@/types';
import type { FilterProps } from '@/types/filter';
import type { PaginatedDataResponse } from '@/types/pagination';
import type { PropertyIssuance } from '@/types/issuance';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Search, Trash2, Printer } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { index, create, edit, destroy } from '@/routes/issuances';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Issuances', href: '/issuances' },
];

interface Filters extends FilterProps {
    document_type?: string | null;
    office_id?: string | null;
    cancelled?: string | null;
}

interface IndexProps {
    issuances: PaginatedDataResponse<PropertyIssuance>;
    filters: Filters;
    offices: { id: number; name: string; code?: string | null }[];
}

export default function IssuancesIndex({ issuances, filters, offices }: IndexProps) {
    const { data, setData } = useForm({
        search: filters.search || '',
        document_type: filters.document_type ? String(filters.document_type) : null,
        office_id: filters.office_id ? String(filters.office_id) : null,
        cancelled: filters.cancelled ? String(filters.cancelled) : null,
    });

    const [selected, setSelected] = useState<PropertyIssuance | null>(null);
    const [openDelete, setOpenDelete] = useState(false);

    const applyFilters = (overrides: Record<string, unknown> = {}) => {
        const merged = { ...data, ...overrides } as typeof data;
        const query: Record<string, string> = {};
        if (merged.search) query.search = String(merged.search);
        if (merged.document_type) query.document_type = String(merged.document_type);
        if (merged.office_id) query.office_id = String(merged.office_id);
        if (merged.cancelled) query.cancelled = String(merged.cancelled);
        router.get(index.url({ query }), { preserveState: true, preserveScroll: true });
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyFilters();
        }
    };

    return (
        <>
            <Head title="Property Issuances (PAR/ICS)" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="Property Issuances" description="PAR (PPE) and ICS (semi-expendable) issuances to offices." />

                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Link href={create()}>
                        <Button>
                            <PlusIcon className="h-4 w-4" />
                            Issue Property
                        </Button>
                    </Link>

                    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <div className="w-full sm:w-[150px]">
                            <CustomComboBox
                                items={[
                                    { value: 'PAR', label: 'PAR' },
                                    { value: 'ICS', label: 'ICS' },
                                ]}
                                placeholder="All types"
                                value={data.document_type}
                                onSelect={(v) => { setData('document_type', v); applyFilters({ document_type: v }); }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[190px]">
                            <CustomComboBox
                                items={offices.map((o) => ({ value: String(o.id), label: o.name }))}
                                placeholder="All offices"
                                value={data.office_id}
                                onSelect={(v) => { setData('office_id', v); applyFilters({ office_id: v }); }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[150px]">
                            <CustomComboBox
                                items={[
                                    { value: '1', label: 'Cancelled' },
                                    { value: '0', label: 'Active' },
                                ]}
                                placeholder="All status"
                                value={data.cancelled}
                                onSelect={(v) => { setData('cancelled', v); applyFilters({ cancelled: v }); }}
                                showClear
                            />
                        </div>
                        <div className="relative w-full sm:w-[220px]">
                            <Label htmlFor="search" className="sr-only">Search</Label>
                            <Input
                                id="search"
                                placeholder="Search doc no./officer/property..."
                                className="w-full pl-8"
                                value={data.search}
                                onChange={(e) => setData('search', e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                            />
                            <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
                        </div>
                    </div>
                </div>

                <div className="w-full overflow-hidden rounded-sm border shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/50">
                            <TableRow>
                                <TableHead className="text-primary font-bold">Doc No.</TableHead>
                                <TableHead className="text-primary font-bold">Type</TableHead>
                                <TableHead className="text-primary font-bold">Property No.</TableHead>
                                <TableHead className="text-primary font-bold">Item</TableHead>
                                <TableHead className="text-primary font-bold">Office</TableHead>
                                <TableHead className="text-primary font-bold">Accountable</TableHead>
                                <TableHead className="text-primary font-bold">Issued</TableHead>
                                <TableHead className="text-primary font-bold">Status</TableHead>
                                <TableHead className="text-primary text-right font-bold">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(issuances?.data?.length ?? 0) > 0 ? (
                                issuances.data.map((iss) => (
                                    <TableRow key={iss.id} className="hover:bg-muted/30 text-sm">
                                        <TableCell className="font-medium">{iss.document_number}</TableCell>
                                        <TableCell><Badge variant="outline">{iss.document_type}</Badge></TableCell>
                                        <TableCell>{iss.items && iss.items.length > 0 ? iss.items[0].property?.property_number ?? '—' : '—'}{iss.items && iss.items.length > 1 ? ` (+${iss.items.length - 1})` : ''}</TableCell>
                                        <TableCell>{iss.items && iss.items.length > 0 ? iss.items[0].property?.item?.name ?? '—' : '—'}{iss.items && iss.items.length > 1 ? ` +${iss.items.length - 1}` : ''}</TableCell>
                                        <TableCell>{iss.office?.name ?? '—'}</TableCell>
                                        <TableCell>{iss.accountable_officer}</TableCell>
                                        <TableCell>{iss.issued_at ? String(iss.issued_at).slice(0, 10) : '—'}</TableCell>
                                        <TableCell>
                                            {iss.cancelled_at ? <Badge variant="destructive">Cancelled</Badge> : <Badge>Active</Badge>}
                                        </TableCell>
                                        <TableCell className="flex items-center justify-end gap-2 text-sm">
                                            <a href={`/issuances/${iss.id}/print`} target="_blank" rel="noreferrer">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600" title="Print">
                                                    <Printer className="h-4 w-4" />
                                                </Button>
                                            </a>
                                            {!iss.cancelled_at && (
                                                <Link href={edit(iss.id)}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" title="Edit">
                                                        <PencilIcon className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-600"
                                                onClick={() => { setSelected(iss); setOpenDelete(true); }}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={9} className="py-3 text-center text-gray-500">
                                        No issuances found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <Pagination data={issuances} />
                </div>
            </div>
        </>
    );
}

IssuancesIndex.layout = {
    breadcrumbs: breadcrumbs,
};
