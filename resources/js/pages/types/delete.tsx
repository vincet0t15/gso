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
import { destroy } from '@/routes/types';
import { useForm } from '@inertiajs/react';

import type { ItemType } from '@/types/type';
import { toast } from 'sonner';

interface DeleteItemTypeDialogProps {
    isOpen: boolean;
    onClose: () => void;
    ItemType: ItemType;
}

export function DeleteItemTypeDialog({ isOpen, onClose, ItemType }: DeleteItemTypeDialogProps) {
    const { delete: destroyRequest, processing, reset } = useForm({});

    const onSubmit = () => {
        destroyRequest(destroy.url(ItemType.id), {
            onSuccess: () => {
                toast.success('ItemType deleted successfully.');
                reset();
                onClose();
            },
            onError: (errors) => {
                const errorMessage = (errors && Object.values(errors).flat().join(', ')) || 'Failed to delete ItemType';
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
                        This action cannot be undone. This will permanently delete the ItemType <span className="font-bold">{ItemType.name}</span>{' '}
                        from our servers.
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


