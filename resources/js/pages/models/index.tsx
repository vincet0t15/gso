import Heading from '@/components/heading';
import Pagination from '@/components/paginationData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type BreadcrumbItem } from '@/types';
import type { FilterProps } from '@/types/filter';
import type { ItemModel } from '@/types/model';
import type { PaginatedDataResponse } from '@/types/pagination';
import { Head, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { index } from '@/routes/models';
import { CreateItemModelDialog } from './create';
import { DeleteItemModelDialog } from './delete';
import { EditItemModelDialog } from './edit';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings',
        href: '/settings/profile',
    },
    {
        title: 'models',
        href: '/models',
    },
];

interface IndexProps {
    models: PaginatedDataResponse<ItemModel>;
    filters: FilterProps;
}
export default function Dashboard({ models, filters }: IndexProps) {
    const { data, setData } = useForm({
        search: filters.search || '',
    });

    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [selectedItemModel, setSelectedItemModel] = useState<ItemModel | null>(null);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const handleEditClick = (ItemModel: ItemModel) => {
        setSelectedItemModel(ItemModel);
        setOpenEditDialog(true);
    };
    const handleDeleteClick = (ItemModel: ItemModel) => {
        setSelectedItemModel(ItemModel);
        setOpenDeleteDialog(true);
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();

            const queryString = data.search ? { search: data.search } : undefined;

            router.get(index.url({ query: queryString }), {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };
    return (
        <>
            <Head title="models" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="ItemModel Management" description="Overview and maintenance of all ItemModel entries." />
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button onClick={() => setOpenCreateDialog(true)}>
                        <PlusIcon className="h-4 w-4" />
                        Create ItemModel
                    </Button>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <div className="relative w-full sm:w-[250px]">
                            <Label htmlFor="search" className="sr-only">
                                Search
                            </Label>
                            <Input
                                id="search"
                                placeholder="Search the models..."
                                className="w-full pl-8"
                                value={data.search}
                                onChange={(e) => setData({ search: e.target.value })}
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
                                <TableHead className="text-primary font-bold">Description</TableHead>

                                <TableHead className="text-primary text-right font-bold">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {models.data.length > 0 ? (
                                models.data.map((ItemModel) => (
                                    <TableRow key={ItemModel.id} className="hover:bg-muted/30 text-sm">
                                        <TableCell className="text-sm">{ItemModel.name}</TableCell>
                                        <TableCell className="text-sm">{ItemModel.description ?? <span className="text-muted-foreground">—</span>}</TableCell>

                                        <TableCell className="flex items-center justify-end gap-2 text-sm">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700"
                                                onClick={() => handleEditClick(ItemModel)}
                                                title="Edit"
                                            >
                                                <PencilIcon className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                onClick={() => handleDeleteClick(ItemModel)}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-3 text-center text-gray-500">
                                        No data available.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <Pagination data={models} />
                </div>
                {openCreateDialog && <CreateItemModelDialog isOpen={openCreateDialog} onClose={() => setOpenCreateDialog(false)} />}

                {openEditDialog && selectedItemModel && (
                    <EditItemModelDialog isOpen={openEditDialog} onClose={() => setOpenEditDialog(false)} ItemModel={selectedItemModel} />
                )}

                {openDeleteDialog && selectedItemModel && (
                    <DeleteItemModelDialog isOpen={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} ItemModel={selectedItemModel} />
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: breadcrumbs,
};
