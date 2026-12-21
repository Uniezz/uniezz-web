import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CoinRateRowProps } from '@/@types';
import { useUpdateCoinRate } from '@/hooks';
import { UIButton } from '@/ui/components';
import { coinRateLabel, moderationErrorMessage, toast } from '@/utils';

/** One amount with its own save, so a slip in one never blocks another. */
export function CoinRateRow({ rate }: CoinRateRowProps) {
  const { t } = useTranslation();
  const { mutateAsync: updateRate, isPending } = useUpdateCoinRate();
  const [amount, setAmount] = useState(String(rate.amount));
  const labelKey = coinRateLabel(rate.key);
  const label = labelKey ? t(labelKey) : rate.key;

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await updateRate({ key: rate.key, amount: Number(amount) });
      toast.success(t('coinAdmin.saved'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('coinAdmin.save'), t));
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="flex items-center gap-4 border-b border-border px-1 py-2"
    >
      <label htmlFor={`rate-${rate.key}`} className="min-w-0 flex-1 text-body">
        {label}
      </label>
      <input
        id={`rate-${rate.key}`}
        type="number"
        required
        min={0}
        max={rate.kind === 'reward' ? 1000 : 10_000}
        step={1}
        className="app-control w-28"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
      />
      <UIButton
        type="submit"
        size="sm"
        bg="secondary"
        aria-label={`${t('coinAdmin.save')}: ${label}`}
        disabled={isPending || amount === '' || Number(amount) === rate.amount}
      >
        {t('coinAdmin.save')}
      </UIButton>
    </form>
  );
}
