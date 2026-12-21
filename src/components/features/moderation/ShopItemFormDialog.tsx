import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ShopItemFormDialogProps, ShopItemFormSchema } from '@/@types';
import { useCreateShopItem, useReplaceShopItem } from '@/hooks';
import { shopItemBody, shopItemTerms } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { ShopItemForm } from './ShopItemForm';

/** Adds an item to the shop, or changes its price and sale. */
export function ShopItemFormDialog({ open, item, onClose }: ShopItemFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createItem, isPending: isCreating } = useCreateShopItem();
  const { mutateAsync: replaceItem, isPending: isReplacing } = useReplaceShopItem();
  const isPending = isCreating || isReplacing;
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    onClose();
  }

  async function submit(values: ShopItemFormSchema) {
    try {
      if (item) await replaceItem({ id: item.id, body: shopItemTerms(values) });
      else await createItem(shopItemBody(values));
      toast.success(t('coinAdmin.saved'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('coinAdmin.save'), t));
    }
  }

  return (
    <UIDialog
      placement="right"
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      dismissible={!isPending && !isDirty}
      title={t(item ? 'coinAdmin.editItem' : 'coinAdmin.newItem')}
      description={t('coinAdmin.itemDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('coinAdmin.save')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <ShopItemForm
        id={formId}
        item={item}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
