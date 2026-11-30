import Heading from '@/components/heading';
import Pagination from '@/components/paginationData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type BreadcrumbItem } from '@/types';
import type { FilterProps } from '@/types/filter';
import type { Oem } from '@/types/oem';
import type { PaginatedDataResponse } from '@/types/pagination';
import { Head, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { index } from '@/routes/oems';
import { CreateOemDialog } from './create';
import { DeleteOemDialog } from './delete';
import { EditOemDialog } from './edit';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings',
        href: '/settings/profile',
    },
    {
        title: 'oems',
        href: '/oems',
    },
];

interface IndexProps {
    oems: PaginatedDataResponse<Oem>;
    filters: FilterProps;
}
export default function Dashboard({ oems, filters }: IndexProps) {
    const { data, setData } = useForm({
        search: filters.search || '',
    });

    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [selectedOem, setSelectedOem] = useState<Oem | null>(null);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const handleEditClick = (Oem: Oem) => {
        setSelectedOem(Oem);
        setOpenEditDialog(true);
    };
    const handleDeleteClick = (Oem: Oem) => {
        setSelectedOem(Oem);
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
            <Head title="oems" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="Oem Management" description="Overview and maintenance of all Oem entries." />
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button onClick={() => setOpenCreateDialog(true)}>
                        <PlusIcon className="h-4 w-4" />
                        Create Oem
                    </Button>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <div className="relative w-full sm:w-[250px]">
                            <Label htmlFor="search" className="sr-only">
                                Search
                            </Label>
                            <Input
                                id="search"
                                placeholder="Search the oems..."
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
                            {oems.data.length > 0 ? (
                                oems.data.map((Oem) => (
                                    <TableRow key={Oem.id} className="hover:bg-muted/30 text-sm">
                                        <TableCell className="text-sm">{Oem.name}</TableCell>
                                        <TableCell className="text-sm">{Oem.description ?? <span className="text-muted-foreground">—</span>}</TableCell>

                                        <TableCell className="flex items-center justify-end gap-2 text-sm">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700"
                                                onClick={() => handleEditClick(Oem)}
                                                title="Edit"
                                            >
                                                <PencilIcon className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                onClick={() => handleDeleteClick(Oem)}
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
                    <Pagination data={oems} />
                </div>
                {openCreateDialog && <CreateOemDialog isOpen={openCreateDialog} onClose={() => setOpenCreateDialog(false)} />}

                {openEditDialog && selectedOem && (
                    <EditOemDialog isOpen={openEditDialog} onClose={() => setOpenEditDialog(false)} Oem={selectedOem} />
                )}

                {openDeleteDialog && selectedOem && (
                    <DeleteOemDialog isOpen={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} Oem={selectedOem} />
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: breadcrumbs,
};
