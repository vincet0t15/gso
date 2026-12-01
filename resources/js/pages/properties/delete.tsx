import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { destroy } from '@/routes/properties';
import { useForm } from '@inertiajs/react';
import type { Property } from '@/types/property';
import { toast } from 'sonner';

interface DeletePropertyDialogProps {
    isOpen: boolean;
    onClose: () => void;
    property: Property;
}

export function DeletePropertyDialog({ isOpen, onClose, property }: DeletePropertyDialogProps) {
    const { delete: destroyRequest, processing, reset } = useForm({});

    const onSubmit = () => {
        destroyRequest(destroy.url(property.id), {
            onSuccess: () => {
                toast.success('Property deleted successfully.');
                reset();
                onClose();
            },
            onError: (errors) => {
                const errorMessage = (errors && Object.values(errors).flat().join(', ')) || 'Failed to delete property';
                toast.error(errorMessage);
            },
        });
    };

    const handleOpenChange = (open: boolean) => {
        onClose();
        if (!open) reset();
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
            <AlertDialogContent className="rounded-md">
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete property <span className="font-bold">{property.property_number}</span>. This action cannot be
                        undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={processing}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onSubmit} disabled={processing}>
                        {processing ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
