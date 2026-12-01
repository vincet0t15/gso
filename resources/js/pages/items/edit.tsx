import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { CustomComboBox } from '@/components/CustomComboBox';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { index, update } from '@/routes/items';
import type { Item, ItemCreateRequest } from '@/types/item';
import { toast } from 'sonner';
import { PlusIcon, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AddBundleComponentsDialog } from './add-bundle-components-dialog';
import { checkName } from '@/routes/items';

interface Props {
    item: Item;
    brands: { id: number; name: string }[];
    models: { id: number; name: string }[];
    categories: { id: number; name: string }[];
    classifications: { id: number; name: string }[];
    units: { id: number; name: string; abbreviation?: string }[];
}

export default function EditItem({ item, brands, models, categories, classifications, units }: Props) {
    const { data, setData, post, processing, errors } = useForm<Omit<ItemCreateRequest, 'images' | 'attachments'> & { image: File | null; _method: string; images: File[]; attachments: File[] }>({
        name: item.name,
        brand_id: item.brand_id ?? null,
        model_id: item.model_id ?? null,
        category_id: item.category_id ?? null,
        classification_id: item.classification_id ?? null,
        unit_id: item.unit_id ?? null,
        description: item.description ?? '',
        image: null,
        images: [],
        attachments: [],
        is_bundle: item.is_bundle ?? false,
        is_active: item.is_active,
        bundle_components: (item.bundle_components ?? []).map((c) => ({ component_item_id: c.id, quantity: c.pivot?.quantity ?? 1 })),
        _method: 'put',
    });

    const [brandValue, setBrandValue] = useState<string | null>(item.brand_id ? String(item.brand_id) : null);
    const [modelValue, setModelValue] = useState<string | null>(item.model_id ? String(item.model_id) : null);
    const [categoryValue, setCategoryValue] = useState<string | null>(item.category_id ? String(item.category_id) : null);
    const [classificationValue, setClassificationValue] = useState<string | null>(item.classification_id ? String(item.classification_id) : null);
    const [unitValue, setUnitValue] = useState<string | null>(item.unit_id ? String(item.unit_id) : null);
    const [preview, setPreview] = useState<string | null>(item.image ? `/storage/${item.image}` : null);
    const [openComponentDialog, setOpenComponentDialog] = useState(false);
    const [componentNames, setComponentNames] = useState<Record<number, string>>(() => {
        const map: Record<number, string> = {};
        (item.bundle_components ?? []).forEach((c) => (map[c.id] = c.name));
        return map;
    });
    const [nameExists, setNameExists] = useState(false);

    useEffect(() => {
        if (!data.name || data.name.trim().length < 2) {
            setNameExists(false);
            return;
        }
        const controller = new AbortController();
        const t = setTimeout(() => {
            fetch(checkName.url({ query: { name: data.name, exclude_id: item.id } }), {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                signal: controller.signal,
            })
                .then((r) => r.json())
                .then((d) => setNameExists(!!d.exists))
                .catch(() => setNameExists(false));
        }, 300);
        return () => {
            clearTimeout(t);
            controller.abort();
        };
    }, [data.name]);

    const toItems = (arr: { id: number; name: string; abbreviation?: string }[]) =>
        arr.map((x) => ({ value: String(x.id), label: x.abbreviation ? `${x.name} (${x.abbreviation})` : x.name }));

    const removeComponent = (idx: number) => {
        setData('bundle_components', (data.bundle_components ?? []).filter((_, i) => i !== idx));
    };
    const updateComponent = (idx: number, patch: Partial<{ component_item_id: number; quantity: number }>) => {
        const next = [...(data.bundle_components ?? [])];
        next[idx] = { ...next[idx], ...patch };
        setData('bundle_components', next);
    };
    const addSelectedComponents = (items: { id: number; name: string }[]) => {
        const existing = new Set((data.bundle_components ?? []).map((c) => c.component_item_id));
        const toAdd = items.filter((i) => !existing.has(i.id)).map((i) => ({ component_item_id: i.id, quantity: 1 }));
        if (toAdd.length) setData('bundle_components', [...(data.bundle_components ?? []), ...toAdd]);
        setComponentNames((prev) => {
            const next = { ...prev };
            items.forEach((i) => (next[i.id] = i.name));
            return next;
        });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('image', file as any);
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(update.url(item.id), {
            forceFormData: true,
            onSuccess: () => toast.success('Item updated successfully.'),
            onError: (errs) => {
                const msg = Object.values(errs).flat().join(', ');
                toast.error(msg || 'Failed to update item. Please check the form.');
            },
        });
    };

    return (
        <>
            <Head title="Edit Item" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 w-full">
                <h1 className="text-2xl font-bold">Edit Item</h1>
                <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="e.g. Epson L5290 Printer" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        <span className="text-orange-600">{errors.name}</span>
                        {nameExists && !errors.name && (
                            <span className="text-orange-600">May kapareho na item na may ganitong pangalan.</span>
                        )}
                    </div>
                    <div className="grid gap-2">
                        <Label>Brand</Label>
                        <CustomComboBox items={toItems(brands)} placeholder="Select brand" value={brandValue} onSelect={(v) => { setBrandValue(v); setData('brand_id', v ? Number(v) : null); }} showClear />
                    </div>
                    <div className="grid gap-2">
                        <Label>Model</Label>
                        <CustomComboBox items={toItems(models)} placeholder="Select model" value={modelValue} onSelect={(v) => { setModelValue(v); setData('model_id', v ? Number(v) : null); }} showClear />
                    </div>
                    <div className="grid gap-2">
                        <Label>Category</Label>
                        <CustomComboBox items={toItems(categories)} placeholder="Select category" value={categoryValue} onSelect={(v) => { setCategoryValue(v); setData('category_id', v ? Number(v) : null); }} showClear />
                    </div>
                    <div className="grid gap-2">
                        <Label>Classification</Label>
                        <CustomComboBox items={toItems(classifications)} placeholder="Select classification" value={classificationValue} onSelect={(v) => { setClassificationValue(v); setData('classification_id', v ? Number(v) : null); }} showClear />
                    </div>
                    <div className="grid gap-2">
                        <Label>Unit of Measurement</Label>
                        <CustomComboBox items={toItems(units)} placeholder="Select unit" value={unitValue} onSelect={(v) => { setUnitValue(v); setData('unit_id', v ? Number(v) : null); }} showClear />
                    </div>

                    <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" placeholder="Enter description/specs (optional)" value={data.description ?? ''} onChange={(e) => setData('description', e.target.value)} />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="image">Image</Label>
                        <Input id="image" type="file" accept="image/*" onChange={handleImageChange} />
                        {preview && (
                            <img src={preview} alt="Preview" className="mt-2 h-40 w-40 rounded border object-cover" />
                        )}
                    </div>

                    {item.images && item.images.length > 0 && (
                        <div className="grid gap-2 md:col-span-2">
                            <Label>Existing Images</Label>
                            <div className="flex flex-wrap gap-2">
                                {item.images.map((img) => (
                                    <div key={img.id} className="relative">
                                        <img src={`/storage/${img.path}`} alt="" className="h-24 w-24 rounded border object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/items/${item.id}/images/${img.id}`, { onSuccess: () => toast.success('Image removed.') })}
                                            className="absolute top-0 right-0 bg-red-600 text-white text-xs px-1 rounded"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="images">Add Images (max 10)</Label>
                        <Input id="images" type="file" accept="image/*" multiple onChange={(e) => setData('images', Array.from(e.target.files ?? []))} />
                    </div>

                    {item.attachments && item.attachments.length > 0 && (
                        <div className="grid gap-2 md:col-span-2">
                            <Label>Existing Attachments</Label>
                            <ul className="text-sm space-y-1">
                                {item.attachments.map((att) => (
                                    <li key={att.id} className="flex items-center justify-between gap-2 rounded border px-2 py-1">
                                        <a href={`/storage/${att.path}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                                            {att.original_name}
                                        </a>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-muted-foreground">{att.size ? Math.round(att.size / 1024) + ' KB' : ''}</span>
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/items/${item.id}/attachments/${att.id}`, { onSuccess: () => toast.success('Attachment removed.') })}
                                                className="text-red-600 text-xs"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="attachments">Add Attachments (max 10MB each)</Label>
                        <Input id="attachments" type="file" multiple onChange={(e) => setData('attachments', Array.from(e.target.files ?? []))} />
                    </div>

                    <div className="flex items-center space-x-2 md:col-span-2">
                        <Checkbox
                            id="is_bundle"
                            checked={data.is_bundle}
                            onCheckedChange={(c) => {
                                const checked = !!c;
                                setData('is_bundle', checked);
                                if (!checked) setData('bundle_components', []);
                            }}
                        />
                        <Label htmlFor="is_bundle">Is Bundle / Set (e.g. 1 Computer Set)</Label>
                    </div>

                    {data.is_bundle && (
                        <div className="md:col-span-2 space-y-3 rounded-lg border p-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="font-medium">Bundle Components</p>
                                    <p className="text-sm text-muted-foreground">Select catalog component items. Components are registered individually during receiving/registration.</p>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => setOpenComponentDialog(true)}>
                                    <PlusIcon className="h-4 w-4" /> Add Components
                                </Button>
                            </div>

                            {(data.bundle_components ?? []).length === 0 && (
                                <p className="text-sm text-muted-foreground">No components added yet. Add at least 1 component for a bundle.</p>
                            )}
                            {Object.entries(errors)
                                .filter(([k]) => k.startsWith('bundle_components'))
                                .map(([k, v]) => (
                                    <p key={k} className="text-sm text-orange-600">{String(v)}</p>
                                ))}

                            {(data.bundle_components ?? []).length > 0 && (
                                <div className="space-y-2">
                                    {(data.bundle_components ?? []).map((comp, idx) => {
                                        const compName = componentNames[comp.component_item_id] ?? `Item #${comp.component_item_id}`;
                                        return (
                                            <div key={`${comp.component_item_id}-${idx}`} className="grid gap-2 md:grid-cols-12 items-center rounded-md border p-2">
                                                <div className="md:col-span-8 text-sm font-medium">{compName}</div>
                                                <div className="md:col-span-3">
                                                    <Input
                                                        type="number"
                                                        min={1}
                                                        value={comp.quantity}
                                                        onChange={(e) => updateComponent(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                                                    />
                                                </div>
                                                <div className="md:col-span-1 flex justify-end">
                                                    <Button type="button" variant="ghost" size="icon" className="text-red-600" onClick={() => removeComponent(idx)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <AddBundleComponentsDialog
                                open={openComponentDialog}
                                onOpenChange={setOpenComponentDialog}
                                excludeIds={(data.bundle_components ?? []).map((c) => c.component_item_id).filter(Boolean)}
                                onAdd={addSelectedComponents}
                            />
                        </div>
                    )}

                    <div className="flex items-center space-x-2 md:col-span-2">
                        <Checkbox id="is_active" checked={data.is_active} onCheckedChange={(c) => setData('is_active', !!c)} />
                        <Label htmlFor="is_active">Active</Label>
                    </div>
                    <div className="flex gap-2 md:col-span-2">
                        <Button type="submit" disabled={processing}>Save</Button>
                        <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">Cancel</Link>
                    </div>
                </form>
            </div>
        </>
    );
}

EditItem.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Items', href: index() },
        { title: 'Edit', href: index() },
    ],
};
