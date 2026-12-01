import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { PropertyItemSummary } from '@/types/property';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (item: PropertyItemSummary) => void;
}

export function ItemPickerDialog({ open, onOpenChange, onSelect }: Props) {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<Paginated<PropertyItemSummary> | null>(null);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search), 300);
        return () => clearTimeout(t);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, open]);

    useEffect(() => {
        if (!open) return;

        const controller = new AbortController();
        setLoading(true);

        const params = new URLSearchParams();
        params.set('page', String(page));
        if (debouncedSearch) params.set('search', debouncedSearch);

        fetch(`/properties/item-options?${params.toString()}`, {
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            signal: controller.signal,
        })
            .then((r) => r.json())
            .then((data) => setResult(data))
            .catch((e) => {
                if (e.name !== 'AbortError') console.error(e);
            })
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, [open, debouncedSearch, page]);

    const handleSelect = (item: PropertyItemSummary) => {
        onSelect(item);
        setSearch('');
        setDebouncedSearch('');
        setPage(1);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select Catalog Item</DialogTitle>
                    <DialogDescription>
                        Only non-bundle, non-consumable items can be registered as property. Consumables are tracked as stock.
                    </DialogDescription>
                </DialogHeader>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search catalog items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                <div className="max-h-80 space-y-1 overflow-y-auto rounded-md border p-2">
                    {loading && <p className="p-2 text-sm text-muted-foreground">Loading...</p>}
                    {!loading && (result?.data?.length ?? 0) === 0 && (
                        <p className="p-2 text-sm text-muted-foreground">No registrable items found.</p>
                    )}
                    {!loading &&
                        result?.data?.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelect(item)}
                                className="flex w-full flex-col items-start gap-0.5 rounded px-2 py-2 text-left hover:bg-muted"
                            >
                                <span className="text-sm font-medium">{item.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {[item.classification?.name, item.category?.name, item.unit?.abbreviation ?? item.unit?.name]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </span>
                            </button>
                        ))}
                </div>

                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                        Page {result?.current_page ?? 1} of {result?.last_page ?? 1}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={(result?.current_page ?? 1) <= 1}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            Prev
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={(result?.current_page ?? 1) >= (result?.last_page ?? 1)}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
