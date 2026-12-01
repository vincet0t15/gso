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
import type { Property, PropertyOption } from '@/types/property';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { index, create, edit } from '@/routes/properties';
import { DeletePropertyDialog } from './delete';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Properties', href: '/properties' },
];

interface Filters extends FilterProps {
    classification_id?: string | null;
    status?: string | null;
}

interface IndexProps {
    properties: PaginatedDataResponse<Property>;
    filters: Filters;
    classifications: { id: number; name: string }[];
    statuses: PropertyOption[];
}

export default function PropertiesIndex({ properties, filters, classifications, statuses }: IndexProps) {
    const { data, setData } = useForm({
        search: filters.search || '',
        classification_id: filters.classification_id ? String(filters.classification_id) : null,
        status: filters.status ? String(filters.status) : null,
    });

    const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const applyFilters = (overrides: Record<string, string | null> = {}) => {
        const merged = { ...data, ...overrides };
        const query: Record<string, string> = {};
        if (merged.search) query.search = merged.search;
        if (merged.classification_id) query.classification_id = merged.classification_id;
        if (merged.status) query.status = merged.status;

        router.get(index.url({ query }), { preserveState: true, preserveScroll: true });
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyFilters();
        }
    };

    const handleDeleteClick = (property: Property) => {
        setSelectedProperty(property);
        setOpenDeleteDialog(true);
    };

    const statusBadgeVariant = (status: string) => {
        switch (status) {
            case 'serviceable':
                return 'default' as const;
            case 'for_repair':
                return 'secondary' as const;
            case 'unserviceable':
            case 'disposed':
                return 'destructive' as const;
            default:
                return 'outline' as const;
        }
    };

    return (
        <>
            <Head title="Property Registration" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="Property Registration" description="Registered LGU properties with property numbers and accountability." />

                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Link href={create()}>
                        <Button>
                            <PlusIcon className="h-4 w-4" />
                            Register Property
                        </Button>
                    </Link>

                    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-[240px]">
                            <Label htmlFor="search" className="sr-only">
                                Search
                            </Label>
                            <Input
                                id="search"
                                placeholder="Search property/serial/office..."
                                className="w-full pl-8"
                                value={data.search}
                                onChange={(e) => setData('search', e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                            />
                            <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
                        </div>
                        <div className="w-full sm:w-[190px]">
                            <CustomComboBox
                                items={classifications.map((c) => ({ value: String(c.id), label: c.name }))}
                                placeholder="All classifications"
                                value={data.classification_id}
                                onSelect={(v) => {
                                    setData('classification_id', v);
                                    applyFilters({ classification_id: v });
                                }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[190px]">
                            <CustomComboBox
                                items={statuses}
                                placeholder="All statuses"
                                value={data.status}
                                onSelect={(v) => {
                                    setData('status', v);
                                    applyFilters({ status: v });
                                }}
                                showClear
                            />
                        </div>
                    </div>
                </div>

                <div className="w-full overflow-hidden rounded-sm border shadow-sm">
                    <Table>
                        <TableHeader className="bg-muted/50">
                            <TableRow>
                                <TableHead className="text-primary font-bold">Property No.</TableHead>
                                <TableHead className="text-primary font-bold">Item</TableHead>
                                <TableHead className="text-primary font-bold">Serial No.</TableHead>
                                <TableHead className="text-primary font-bold">Acquired</TableHead>
                                <TableHead className="text-primary font-bold">Cost</TableHead>
                                <TableHead className="text-primary font-bold">Doc</TableHead>
                                <TableHead className="text-primary font-bold">Status</TableHead>
                                <TableHead className="text-primary text-right font-bold">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(properties?.data?.length ?? 0) > 0 ? (
                                properties.data.map((property) => (
                                    <TableRow key={property.id} className="hover:bg-muted/30 text-sm">
                                        <TableCell className="font-medium">{property.property_number}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{property.item?.name ?? '—'}</div>
                                            {property.classification?.name && (
                                                <div className="text-xs text-muted-foreground">{property.classification.name}</div>
                                            )}
                                        </TableCell>
                                        <TableCell>{property.serial_number || <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell>
                                            {property.acquisition_date ? String(property.acquisition_date).slice(0, 10) : <span className="text-muted-foreground">—</span>}
                                        </TableCell>
                                        <TableCell>
                                            {property.acquisition_cost != null ? Number(property.acquisition_cost).toLocaleString(undefined, { minimumFractionDigits: 2 }) : <span className="text-muted-foreground">—</span>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{property.document_type ?? 'PAR'}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={statusBadgeVariant(property.status)}>{property.status_label ?? property.status}</Badge>
                                        </TableCell>
                                        <TableCell className="flex items-center justify-end gap-2 text-sm">
                                            <Link href={edit(property.id)}>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700" title="Edit">
                                                    <PencilIcon className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDeleteClick(property)} title="Delete">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="py-3 text-center text-gray-500">
                                        No properties registered yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <Pagination data={properties} />
                </div>
                {openDeleteDialog && selectedProperty && (
                    <DeletePropertyDialog isOpen={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} property={selectedProperty} />
                )}
            </div>
        </>
    );
}

PropertiesIndex.layout = {
    breadcrumbs: breadcrumbs,
};
