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
import { destroy } from '@/routes/models';
import { useForm } from '@inertiajs/react';

import type { ItemModel } from '@/types/model';
import { toast } from 'sonner';

interface DeleteItemModelDialogProps {
    isOpen: boolean;
    onClose: () => void;
    ItemModel: ItemModel;
}

export function DeleteItemModelDialog({ isOpen, onClose, ItemModel }: DeleteItemModelDialogProps) {
    const { delete: destroyRequest, processing, reset } = useForm({});

    const onSubmit = () => {
        destroyRequest(destroy.url(ItemModel.id), {
            onSuccess: () => {
                toast.success('ItemModel deleted successfully.');
                reset();
                onClose();
            },
            onError: (errors) => {
                const errorMessage = (errors && Object.values(errors).flat().join(', ')) || 'Failed to delete ItemModel';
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
                        This action cannot be undone. This will permanently delete the ItemModel <span className="font-bold">{ItemModel.name}</span>{' '}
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


