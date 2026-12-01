import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type BreadcrumbItem } from '@/types';
import type { PaginatedDataResponse } from '@/types/pagination';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Download, Upload } from 'lucide-react';
import { useState } from 'react';
import { index } from '@/routes/items';
import { dashboard } from '@/routes';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Items', href: '/items' },
    { title: 'Import', href: '/items' },
];

interface Props {
    brands: { id: number; name: string }[];
    models: { id: number; name: string }[];
    categories: { id: number; name: string }[];
    classifications: { id: number; name: string }[];
    units: { id: number; name: string; abbreviation?: string }[];
}

export default function ImportItems({ brands, models, categories, classifications, units }: Props) {
    const { flash } = usePage<{ flash?: { import_result?: { created: number; errors: string[] } } }>().props;
    const result = flash?.import_result;

    const { data, setData, post, processing, errors, reset } = useForm<{ file: File | null }>({ file: null });
    const [fileName, setFileName] = useState<string>('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.file) return;
        post('/items/import', {
            forceFormData: true,
            onSuccess: () => reset(),
        });
    };

    const templateCsv = 'name,brand,model,category,classification,unit,description,is_bundle\nEpson L5290 Printer,Epson,Printer,ICT Equipment,PPE,Unit,Ink tank printer,0\n';

    const downloadTemplate = () => {
        const blob = new Blob([templateCsv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'items-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Head title="Import Items" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Heading title="Bulk Import Items" description="Upload a CSV file to create multiple catalog items at once." />

                <div className="flex gap-2">
                    <Button variant="outline" onClick={downloadTemplate}>
                        <Download className="h-4 w-4" /> Download Template
                    </Button>
                    <Link href={index()} className="inline-flex items-center rounded-md border px-4 py-2 text-sm">
                        Back to Items
                    </Link>
                </div>

                <form onSubmit={submit} className="grid gap-4 max-w-xl">
                    <div className="grid gap-2">
                        <Label htmlFor="file">CSV File</Label>
                        <Input
                            id="file"
                            type="file"
                            accept=".csv,text/csv"
                            onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                setData('file', f);
                                setFileName(f?.name ?? '');
                            }}
                        />
                        {fileName && <span className="text-sm text-muted-foreground">{fileName}</span>}
                        {errors.file && <span className="text-orange-600">{errors.file}</span>}
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing || !data.file}>
                            <Upload className="h-4 w-4" /> {processing ? 'Importing...' : 'Import'}
                        </Button>
                    </div>
                </form>

                {result && (
                    <div className="rounded-md border p-4 space-y-2">
                        <p className="font-medium">Import result: {result.created} item(s) created.</p>
                        {result.errors.length > 0 && (
                            <div>
                                <p className="text-sm text-orange-600 font-medium">{result.errors.length} error(s):</p>
                                <ul className="text-sm text-orange-600 list-disc pl-5">
                                    {result.errors.map((e, i) => (
                                        <li key={i}>{e}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

ImportItems.layout = {
    breadcrumbs: breadcrumbs,
};
