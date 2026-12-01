import Heading from '@/components/heading';
import Pagination from '@/components/paginationData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { type BreadcrumbItem } from '@/types';
import type { FilterProps } from '@/types/filter';
import type { Item } from '@/types/item';
import type { PaginatedDataResponse } from '@/types/pagination';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Search, Trash2, RotateCcw, Upload, Eye } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CustomComboBox } from '@/components/CustomComboBox';
import { index } from '@/routes/items';
import { create } from '@/routes/items';
import { edit } from '@/routes/items';
import { restore } from '@/routes/items';
import { show } from '@/routes/items';
import { DeleteItemDialog } from './delete';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Items',
        href: '/items',
    },
];

interface IndexProps {
    items: PaginatedDataResponse<Item>;
    filters: FilterProps & {
        brand_id?: string | null;
        category_id?: string | null;
        classification_id?: string | null;
        is_active?: string | null;
        trashed?: boolean;
    };
    brands: { id: number; name: string }[];
    models: { id: number; name: string }[];
    categories: { id: number; name: string }[];
    classifications: { id: number; name: string }[];
    units: { id: number; name: string; abbreviation?: string }[];
}
export default function ItemsIndex({ items, filters, brands, models, categories, classifications, units }: IndexProps) {
    const { data, setData } = useForm({
        search: filters.search || '',
        brand_id: filters.brand_id ? String(filters.brand_id) : null,
        category_id: filters.category_id ? String(filters.category_id) : null,
        classification_id: filters.classification_id ? String(filters.classification_id) : null,
        is_active: filters.is_active != null && filters.is_active !== '' ? String(filters.is_active) : null,
        trashed: !!filters.trashed,
    });

    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const applyFilters = (overrides: Record<string, unknown> = {}) => {
        const merged = { ...data, ...overrides } as typeof data;
        const query: Record<string, string> = {};
        if (merged.search) query.search = String(merged.search);
        if (merged.brand_id) query.brand_id = String(merged.brand_id);
        if (merged.category_id) query.category_id = String(merged.category_id);
        if (merged.classification_id) query.classification_id = String(merged.classification_id);
        if (merged.is_active != null && merged.is_active !== '') query.is_active = String(merged.is_active);
        if (merged.trashed) query.trashed = '1';
        router.get(index.url({ query }), { preserveState: true, preserveScroll: true });
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyFilters();
        }
    };

    const handleDeleteClick = (item: Item) => {
        setSelectedItem(item);
        setOpenDeleteDialog(true);
    };

    const handleRestoreClick = (item: Item) => {
        router.post(restore.url(item.id), {}, {
            onSuccess: () => toast.success('Item restored successfully.'),
        });
    };
    return (
        <>
            <Head title="Item Catalog" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="Item Catalog" description="Master list of all items that can be procured or received." />
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Link href={create()}>
                        <Button>
                            <PlusIcon className="h-4 w-4" />
                            Create Item
                        </Button>
                    </Link>
                    <Link href="/items/import">
                        <Button variant="outline">
                            <Upload className="h-4 w-4" />
                            Import
                        </Button>
                    </Link>

                    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <div className="w-full sm:w-[170px]">
                            <CustomComboBox
                                items={brands.map((b) => ({ value: String(b.id), label: b.name }))}
                                placeholder="All brands"
                                value={data.brand_id}
                                onSelect={(v) => { setData('brand_id', v); applyFilters({ brand_id: v }); }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[170px]">
                            <CustomComboBox
                                items={categories.map((c) => ({ value: String(c.id), label: c.name }))}
                                placeholder="All categories"
                                value={data.category_id}
                                onSelect={(v) => { setData('category_id', v); applyFilters({ category_id: v }); }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[190px]">
                            <CustomComboBox
                                items={classifications.map((c) => ({ value: String(c.id), label: c.name }))}
                                placeholder="All classifications"
                                value={data.classification_id}
                                onSelect={(v) => { setData('classification_id', v); applyFilters({ classification_id: v }); }}
                                showClear
                            />
                        </div>
                        <div className="w-full sm:w-[150px]">
                            <CustomComboBox
                                items={[
                                    { value: '1', label: 'Active' },
                                    { value: '0', label: 'Inactive' },
                                ]}
                                placeholder="All status"
                                value={data.is_active}
                                onSelect={(v) => { setData('is_active', v); applyFilters({ is_active: v }); }}
                                showClear
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm whitespace-nowrap">
                            <input
                                type="checkbox"
                                checked={!!data.trashed}
                                onChange={(e) => { setData('trashed', e.target.checked); applyFilters({ trashed: e.target.checked }); }}
                            />
                            Show deleted
                        </label>
                        <div className="relative w-full sm:w-[220px]">
                            <Label htmlFor="search" className="sr-only">
                                Search
                            </Label>
                            <Input
                                id="search"
                                placeholder="Search the items..."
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
                                <TableHead className="text-primary font-bold">Name</TableHead>
                                <TableHead className="text-primary font-bold">Brand</TableHead>
                                <TableHead className="text-primary font-bold">Model</TableHead>
                                <TableHead className="text-primary font-bold">Category</TableHead>
                                <TableHead className="text-primary font-bold">Classification</TableHead>
                                <TableHead className="text-primary font-bold">Unit</TableHead>
                                <TableHead className="text-primary font-bold">Active</TableHead>
                                <TableHead className="text-primary text-right font-bold">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(items?.data?.length ?? 0) > 0 ? (
                                items.data.map((item) => (
                                    <TableRow key={item.id} className="hover:bg-muted/30 text-sm">
                                        <TableCell className="text-sm">
                                            <div className="font-medium">{item.name}</div>
                                            {item.is_bundle && (
                                                <div className="text-xs text-muted-foreground">
                                                    Bundle: {item.bundle_components?.length ?? 0} component(s)
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-sm">{item.brand?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell className="text-sm">{item.model?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell className="text-sm">{item.category?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell className="text-sm">{item.classification?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell className="text-sm">{item.unit?.abbreviation ?? item.unit?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                                        <TableCell className="text-sm">{item.is_active ? <Badge>Yes</Badge> : <Badge variant="secondary">No</Badge>}</TableCell>
                                        <TableCell className="flex items-center justify-end gap-2 text-sm">
                                            <Link href={show(item.id)}>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700" title="View">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {!item.deleted_at && (
                                                <Link href={edit(item.id)}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700" title="Edit">
                                                        <PencilIcon className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {item.deleted_at ? (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700" onClick={() => handleRestoreClick(item)} title="Restore">
                                                    <RotateCcw className="h-4 w-4" />
                                                </Button>
                                            ) : (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDeleteClick(item)} title="Delete">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={10} className="py-3 text-center text-gray-500">
                                        No data available.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <Pagination data={items} />
                </div>
                {openDeleteDialog && selectedItem && (
                    <DeleteItemDialog isOpen={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} item={selectedItem} />
                )}
            </div>
        </>
    );
}

ItemsIndex.layout = {
    breadcrumbs: breadcrumbs,
};
