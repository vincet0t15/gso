import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ItemOption {
    id: number;
    name: string;
}

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    excludeIds: number[];
    onAdd: (items: ItemOption[]) => void;
}

export function AddBundleComponentsDialog({ open, onOpenChange, excludeIds, onAdd }: Props) {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<Paginated<ItemOption> | null>(null);
    const [selected, setSelected] = useState<Record<number, ItemOption>>({});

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
        if (excludeIds.length) params.set('exclude', excludeIds.join(','));

        fetch(`/items/component-options?${params.toString()}`, {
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
    }, [open, debouncedSearch, page, excludeIds.join(',')]);

    const toggle = (item: ItemOption, checked: boolean) => {
        setSelected((prev) => {
            const next = { ...prev };
            if (checked) next[item.id] = item;
            else delete next[item.id];
            return next;
        });
    };

    const handleAdd = () => {
        onAdd(Object.values(selected));
        setSelected({});
        setSearch('');
        setDebouncedSearch('');
        setPage(1);
        onOpenChange(false);
    };

    const handleOpenChange = (v: boolean) => {
        if (!v) {
            setSelected({});
            setSearch('');
            setDebouncedSearch('');
            setPage(1);
        }
        onOpenChange(v);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add Bundle Components</DialogTitle>
                    <DialogDescription>Search, check multiple items, then add them all at once.</DialogDescription>
                </DialogHeader>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search component items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                <div className="max-h-80 overflow-y-auto rounded-md border p-2 space-y-1">
                    {loading && <p className="text-sm text-muted-foreground p-2">Loading...</p>}
                    {!loading && (result?.data?.length ?? 0) === 0 && (
                        <p className="text-sm text-muted-foreground p-2">No available items found.</p>
                    )}
                    {!loading &&
                        result?.data?.map((i) => (
                            <label key={i.id} className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted cursor-pointer">
                                <Checkbox checked={!!selected[i.id]} onCheckedChange={(c) => toggle(i, !!c)} />
                                <span className="text-sm">{i.name}</span>
                            </label>
                        ))}
                </div>

                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                        Page {result?.current_page ?? 1} of {result?.last_page ?? 1} · {Object.keys(selected).length} selected
                    </span>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={(result?.current_page ?? 1) <= 1} onClick={() => setPage((p) => p - 1)}>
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
                    <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={handleAdd} disabled={Object.keys(selected).length === 0}>
                        Add Selected ({Object.keys(selected).length})
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}