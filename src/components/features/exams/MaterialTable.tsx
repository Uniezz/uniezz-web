import { useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TableVirtuoso } from 'react-virtuoso';
import { useSearch } from '@tanstack/react-router';
import type { StudyFile } from '@/@types';
import { fixedTable, tableCellTextClass, tableHeaderCellClass } from '@/ui/virtuoso';
import { PreviewStudyFileButton } from './PreviewStudyFileButton';
import { phoneTableClass } from './phoneTable';
import { studyFileTypeLabels, toast, dateFormatter } from '@/utils';
import { useDeleteStudyFile, useMyProfile, useStudyFiles } from '@/hooks';
import { UIButton, UIDialog, UIEmpty, UIPanel, UIQueryError } from '@/ui/components';
import { SendToChatButton } from '@/components/features/chat/SendToChatButton';

// Name columns share the spare width; the rest fit their longest label in every language.
const columnWidths = ['', '10rem', '9rem', '6.5rem'];
const tableComponents = fixedTable(columnWidths);

export function MaterialTable() {
  const { t, i18n } = useTranslation();
  const { university, q } = useSearch({ from: '/_app/exams' });
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useStudyFiles({ q, universityId: university, mine: true });
  const { data: me } = useMyProfile();
  const [toDelete, setToDelete] = useState<StudyFile | null>(null);
  const { mutate: deleteFile, isPending: isDeleting } = useDeleteStudyFile();
  const files = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const date = dateFormatter(i18n.language, { dateStyle: 'medium' });

  return (
    <UIPanel className="flex min-h-0 flex-1 flex-col overflow-hidden p-2 max-lg:rounded-2xl max-lg:p-0">
      {!isPending && !isError && files.length === 0 ? (
        <UIEmpty />
      ) : (
        <div className="min-h-0 min-w-0 flex-1 overflow-x-auto">
          <div className="flex h-full min-w-[640px] flex-col max-lg:min-w-0">
            <table className="w-full table-fixed text-left text-body max-lg:hidden">
              <colgroup>
                {columnWidths.map((width, index) => (
                  <col key={index} style={width ? { width } : undefined} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  {[t('postComposer.title'), t('app.type'), t('feed.date'), t('app.actions')].map(
                    (label) => (
                      <th key={label} scope="col" className={tableHeaderCellClass}>
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
            </table>
            <TableVirtuoso
              data={files}
              computeItemKey={(_, file) => file.id}
              endReached={() => {
                if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
              }}
              className={`scrollbar-gray min-h-0 flex-1 ${phoneTableClass}`}
              components={tableComponents}
              aria-label={t('app.myUploads')}
              itemContent={(_, file) => (
                <>
                  <td className="border-t border-white-5 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText size={18} className="shrink-0 text-secondary" aria-hidden="true" />
                      <span className="min-w-0 font-semibold max-lg:truncate">{file.title}</span>
                    </div>
                  </td>
                  <td className={`${tableCellTextClass} max-lg:truncate`}>
                    {t(studyFileTypeLabels[file.type])}
                  </td>
                  <td className={tableCellTextClass}>{date.format(new Date(file.createdAt))}</td>
                  <td className="border-t border-white-5 px-4 py-3 max-lg:col-span-2">
                    <div className="flex justify-end gap-2">
                      <SendToChatButton
                        card={{ itemType: 'notes', itemId: file.id }}
                        className="text-secondary enabled:hover:text-white"
                      />
                      <PreviewStudyFileButton file={file} />
                      {me?.id === file.authorId && (
                        <UIButton
                          size="icon"
                          bg="transparent"
                          aria-label={t('exams.deleteFile')}
                          className="border-0 text-danger enabled:hover:bg-transparent enabled:hover:text-danger-hover"
                          onClick={() => setToDelete(file)}
                        >
                          <Trash2 size={15} />
                        </UIButton>
                      )}
                    </div>
                  </td>
                </>
              )}
            />
          </div>
        </div>
      )}
      {isError && <UIQueryError retry={() => void refetch()} />}
      <UIDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={t('exams.deleteFileTitle')}
        description={t('exams.deleteFileDescription')}
      >
        <div className="flex justify-end gap-3">
          <UIButton bg="secondary" disabled={isDeleting} onClick={() => setToDelete(null)}>
            {t('postComposer.cancel')}
          </UIButton>
          <UIButton
            bg="danger"
            disabled={isDeleting}
            onClick={() =>
              toDelete &&
              deleteFile(toDelete.id, {
                onSuccess: () => {
                  setToDelete(null);
                  toast.success(t('exams.fileDeleted'));
                },
                onError: () => toast.error(t('apiState.error')),
              })
            }
          >
            {t('app.remove')}
          </UIButton>
        </div>
      </UIDialog>
    </UIPanel>
  );
}
