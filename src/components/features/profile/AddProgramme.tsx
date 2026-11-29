import { apiErrorKey, captureAnalytics, toast } from '@/utils';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useProfileProgrammes } from '@/hooks';
import type { components } from '@/@types/schema';
import { UIButton, UIDialog, UIDialogFooter, UIField } from '@/ui/components';
import { addProgrammeSchema } from '@/schemas';
import { ProgrammePicker } from './ProgrammePicker';

export function AddProgramme({
  programmes,
  universityId,
}: {
  programmes: components['schemas']['Programme'][];
  universityId: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { saveProgramme, isSaving: isPending } = useProfileProgrammes();
  const { control, handleSubmit, reset } = useForm<{ programmeId: string }>({
    resolver: zodResolver(addProgrammeSchema),
    defaultValues: { programmeId: '' },
  });
  const programmeId = useWatch({ control, name: 'programmeId' });
  const exists = programmes.some((p) => p.programmeId === programmeId);

  async function addProgramme({ programmeId }: { programmeId: string }) {
    try {
      await saveProgramme({
        programme: {
          programmeId,
          yearOfStudy: null,
          isPrimary: programmes.length === 0,
          status: 'active',
          modeOfStudies: null,
        },
      });
      toast.success(t('app.saved'));
      setOpen(false);
    } catch (error) {
      toast.error(t(apiErrorKey(error, 'apiState.profileSaveError')));
    }
  }

  return (
    <>
      <UIButton
        size="sm"
        bg="secondary"
        leftIcon={Plus}
        className="h-9.5 min-h-9.5 px-3 py-0 text-micro"
        onClick={() => {
          reset();
          setOpen(true);
        }}
      >
        {t('app.addProgramme')}
      </UIButton>
      <UIDialog
        placement="right"
        // a bottom sheet on a phone, as the mobile app's form sheets
        sheet
        open={open}
        onOpenChange={setOpen}
        title={t('app.addProgramme')}
        description={t('app.addProgrammeDescription')}
        className="overflow-visible"
      >
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handleSubmit(addProgramme, () =>
            captureAnalytics('programme_add_form_validation_failed'),
          )}
        >
          <div className="flex-1 space-y-4">
            <UIField label={t('app.programme')}>
              <Controller
                control={control}
                name="programmeId"
                render={({ field }) => (
                  <ProgrammePicker
                    // a reopened dialog starts from an empty field
                    key={String(open)}
                    universityId={universityId}
                    programmeId={field.value}
                    name=""
                    onPick={field.onChange}
                  />
                )}
              />
            </UIField>
            {exists && <p className="text-label text-secondary">{t('app.programmeExists')}</p>}
          </div>
          <UIDialogFooter className="bg-transparent">
            <UIButton bg="secondary" type="button" onClick={() => setOpen(false)}>
              {t('app.cancel')}
            </UIButton>
            <UIButton type="submit" leftIcon={Plus} disabled={!programmeId || exists || isPending}>
              {t('app.addProgramme')}
            </UIButton>
          </UIDialogFooter>
        </form>
      </UIDialog>
    </>
  );
}
