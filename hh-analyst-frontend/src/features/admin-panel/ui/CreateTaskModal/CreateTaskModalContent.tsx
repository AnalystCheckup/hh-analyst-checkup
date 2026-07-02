import { Flex, Text } from '@hh.ru/magritte-ui'

import { steps } from '../../model/constants'
import type { OpenTaskStepProps } from '../../model/openTaskTypes'

type CreateTaskModalContentProps = OpenTaskStepProps & {
  submitMessage: string | null
}

export function CreateTaskModalContent({
  values,
  errors,
  attachedFiles,
  isAttachedFilesLoading,
  deletingAttachedFileIds,
  attachedFilesError,
  fileUploadProgress,
  onDeleteAttachedFile,
  showFileEmptyStates,
  submitMessage,
  onChange,
}: CreateTaskModalContentProps) {
  return (
    <Flex direction="column" gap={32}>
      {submitMessage && (
        <Flex
          role="alert"
          p={12}
          style={{
            background: '#fff4f2',
            border: '1px solid #d92d20',
            borderRadius: 8,
          }}
        >
          <Text color="negative">{submitMessage}</Text>
        </Flex>
      )}

      {steps.map(({ key, component: StepComponent }) => (
        <Flex key={key} direction="column" gap={24}>
          <StepComponent
            values={values}
            errors={errors}
            attachedFiles={attachedFiles}
            isAttachedFilesLoading={isAttachedFilesLoading}
            deletingAttachedFileIds={deletingAttachedFileIds}
            attachedFilesError={attachedFilesError}
            fileUploadProgress={fileUploadProgress}
            onDeleteAttachedFile={onDeleteAttachedFile}
            showFileEmptyStates={showFileEmptyStates}
            onChange={onChange}
          />
        </Flex>
      ))}
    </Flex>
  )
}
