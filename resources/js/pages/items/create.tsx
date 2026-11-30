import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { CustomComboBox } from '@/components/CustomComboBox';
import { Head, Link, useForm } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { index, store } from '@/routes/items';
import type { ItemCreateRequest } from '@/types/item';
import { toast } from 'sonner';
import { useState } from 'react';

interface Props {
    brands: { id: number; name: string }[];
    models: { id: number; name: string }[];
    categories: { id: number; name: string }[];
    classifications: { id: number; name: string }[];
    units: { id: number; name: string; abbreviation?: string }[];
}

export default function CreateItem({ brands, models, categories, classifications, units }: Props) {
    const { data, setData, post, processing, errors } = useForm<ItemCreateRequest & { image: File | null }>({
        name: '',
        brand_id: null,
        model_id: null,
        category_id: null,
        classification_id: null,
        unit_id: null,
        description: '',
        image: null,
        tracking_method: 'individual',
        is_active: true,
    });

    const [brandValue, setBrandValue] = useState<string | null>(null);
    const [modelValue, setModelValue] = useState<string | null>(null);
    const [categoryValue, setCategoryValue] = useState<string | null>(null);
    const [classificationValue, setClassificationValue] = useState<string | null>(null);
    const [unitValue, setUnitValue] = useState<string | null>(null);
    const [trackingValue, setTrackingValue] = useState<string | null>('individual');
    const [preview, setPreview] = useState<string | null>(null);

    const toItems = (arr: { id: number; name: string; abbreviation?: string }[]) =>
        arr.map((x) => ({ value: String(x.id), label: x.abbreviation ? `${x.name} (${x.abbreviation})` : x.name }));

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('image', file as any);
        if (file) {
            setPreview(URL.createObjectURL(file));
        } else {
            setPreview(null);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(store.url(), {
            forceFormData: true,
            onSuccess: () => toast.success('Item created successfully.'),
        });
    };

    return (
        <>
            <Head title="Create Item" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 max-w-3xl">
                <h1 className="text-2xl font-bold">Create Item</h1>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="e.g. Epson L5290 Printer" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        <span className="text-orange-600">{errors.name}</span>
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
                    <div className="grid gap-2">
                        <Label>Tracking Method</Label>
                        <CustomComboBox items={[{ value: 'individual', label: 'Individual' }, { value: 'stock', label: 'Stock' }]} placeholder="Select tracking method" value={trackingValue} onSelect={(v) => { setTrackingValue(v); setData('tracking_method', (v as 'individual' | 'stock') || 'individual'); }} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" placeholder="Enter description (optional)" value={data.description ?? ''} onChange={(e) => setData('description', e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="image">Image</Label>
                        <Input id="image" type="file" accept="image/*" onChange={handleImageChange} />
                        {preview && (
                            <img src={preview} alt="Preview" className="mt-2 h-40 w-40 rounded border object-cover" />
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox id="is_active" checked={data.is_active} onCheckedChange={(c) => setData('is_active', !!c)} />
                        <Label htmlFor="is_active">Active</Label>
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing}>Save</Button>
                        <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">Cancel</Link>
                    </div>
                </form>
            </div>
        </>
    );
}

CreateItem.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Items', href: index() },
        { title: 'Create', href: index() },
    ],
};
