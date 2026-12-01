import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { index } from '@/routes/properties';
import type { Property, PropertyOption } from '@/types/property';
import { PropertyForm } from './property-form';

interface Props {
    property: Property;
    classifications: { id: number; name: string }[];
    statuses: PropertyOption[];
    acquisitionModes: PropertyOption[];
}

export default function EditProperty({ property, classifications, statuses, acquisitionModes }: Props) {
    return (
        <>
            <Head title={`Edit ${property.property_number}`} />
            <div className="flex h-full w-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold">Edit Property</h1>
                    <p className="text-sm text-muted-foreground">{property.property_number}</p>
                </div>
                <PropertyForm
                    property={property}
                    classifications={classifications}
                    statuses={statuses}
                    acquisitionModes={acquisitionModes}
                />
            </div>
        </>
    );
}

EditProperty.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Properties', href: index() },
        { title: 'Edit', href: index() },
    ],
};
