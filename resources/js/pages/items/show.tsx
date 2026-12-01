import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Item } from '@/types/item';
import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Download, ImageIcon, PencilIcon, Package } from 'lucide-react';
import { useState } from 'react';
import { dashboard } from '@/routes';
import { index, edit } from '@/routes/items';

export default function ShowItem({ item }: { item: Item }) {
    const images = item.images ?? [];
    const [activeIdx, setActiveIdx] = useState(0);
    const activeImage = images.length > 0 ? images[activeIdx] : null;
    const fallback = item.image ? `/storage/${item.image}` : null;

    const prev = () => setActiveIdx((i) => (i > 0 ? i - 1 : images.length - 1));
    const next = () => setActiveIdx((i) => (i < images.length - 1 ? i + 1 : 0));

    return (
        <>
            <Head title={item.name} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <Heading title={item.name} description={item.description ?? 'Catalog item details'} />
                    <div className="flex gap-2">
                        <Link href={edit(item.id)}>
                            <Button variant="outline" size="sm">
                                <PencilIcon className="h-4 w-4" /> Edit
                            </Button>
                        </Link>
                        <Link href={index()}>
                            <Button variant="ghost" size="sm">Back</Button>
                        </Link>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Gallery */}
                    <div className="space-y-3">
                        <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-muted/30">
                            {activeImage ? (
                                <img src={`/storage/${activeImage.path}`} alt={item.name} className="h-full w-full object-contain" />
                            ) : fallback ? (
                                <img src={fallback} alt={item.name} className="h-full w-full object-contain" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                    <ImageIcon className="h-16 w-16" />
                                </div>
                            )}
                            {images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prev}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1 shadow"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={next}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1 shadow"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                        </div>
                        {images.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto">
                                {images.map((img, idx) => (
                                    <button
                                        key={img.id}
                                        type="button"
                                        onClick={() => setActiveIdx(idx)}
                                        className={`h-16 w-16 shrink-0 overflow-hidden rounded border ${idx === activeIdx ? 'ring-2 ring-primary' : ''}`}
                                    >
                                        <img src={`/storage/${img.path}`} alt="" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {item.is_bundle && <Badge variant="secondary">Bundle / Set</Badge>}
                            <Badge variant={item.is_active ? 'default' : 'outline'}>{item.is_active ? 'Active' : 'Inactive'}</Badge>
                            {item.classification?.name && <Badge variant="outline">{item.classification.name}</Badge>}
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Specifications</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <p className="text-muted-foreground">Brand</p>
                                    <p className="font-medium">{item.brand?.name ?? '—'}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Model</p>
                                    <p className="font-medium">{item.model?.name ?? '—'}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Category</p>
                                    <p className="font-medium">{item.category?.name ?? '—'}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Unit</p>
                                    <p className="font-medium">{item.unit?.abbreviation ?? item.unit?.name ?? '—'}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-muted-foreground">Description</p>
                                    <p className="font-medium whitespace-pre-wrap">{item.description ?? '—'}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {item.is_bundle && (item.bundle_components?.length ?? 0) > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Package className="h-4 w-4" /> Bundle Components
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-1 text-sm">
                                        {(item.bundle_components ?? []).map((c) => (
                                            <li key={c.id} className="flex justify-between rounded border px-2 py-1">
                                                <span>{c.name}</span>
                                                <span className="text-muted-foreground">× {c.pivot?.quantity ?? 1}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}

                        {(item.attachments?.length ?? 0) > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Attachments</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-1 text-sm">
                                        {(item.attachments ?? []).map((att) => (
                                            <li key={att.id}>
                                                <a
                                                    href={`/storage/${att.path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-2 text-blue-600 hover:underline"
                                                >
                                                    <Download className="h-4 w-4" />
                                                    {att.original_name}
                                                    {att.size ? <span className="text-muted-foreground text-xs">({Math.round(att.size / 1024)} KB)</span> : null}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

ShowItem.layout = (props: { item: Item }) => ({
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Items', href: '/items' },
        { title: props.item.name, href: '/items' },
    ],
});
