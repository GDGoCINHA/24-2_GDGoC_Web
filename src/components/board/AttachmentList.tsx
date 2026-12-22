import SafeExternalLink from '@/components/ui/common/SafeExternalLink'
import type { AttachmentResponse } from '@/types/board'
import { cn } from '@/utils/cn'

/** 파일·링크 첨부가 함께 쓰는 한 줄 모양. 글자색만 종류에 따라 다르다. */
const ITEM_CLASS =
  'flex items-center gap-2 rounded-[10px] bg-[rgba(240,234,228,0.06)] px-4 py-[9px] text-[15px] transition-colors hover:bg-[rgba(240,234,228,0.11)]'

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

/**
 * 서버 PR #336(feature/board-common) 머지 전까지 dev-api 의 첨부 응답은
 * {id, fileUrl, fileName} 3필드뿐이라 kind 가 오지 않는다. kind 를 그대로 비교하면
 * 파일 첨부가 전부 링크 분기로 떨어져 빈 <a> 가 된다.
 * 구계약에는 링크 첨부 자체가 없으므로, kind 가 없으면 파일로 본다.
 */
const isFileAttachment = (attachment: AttachmentResponse): boolean =>
  attachment.kind ? attachment.kind === 'FILE' : Boolean(attachment.fileUrl ?? attachment.fileName)

const AttachmentLabel = ({
  attachment,
  isFile
}: {
  attachment: AttachmentResponse
  isFile: boolean
}) =>
  isFile ? (
    <>
      <span className="flex-1 truncate">{attachment.fileName}</span>
      {attachment.fileSize !== null && attachment.fileSize !== undefined && (
        <span className="shrink-0 text-sm text-dusk-ink-800">
          {formatFileSize(attachment.fileSize)}
        </span>
      )}
    </>
  ) : (
    // flex 컨테이너에 직접 둔 텍스트에는 말줄임이 안 걸려 긴 URL 이 오른쪽 여백까지 잘린다.
    <span className="truncate">{attachment.url}</span>
  )

export interface AttachmentListProps {
  attachments: AttachmentResponse[]
}

/**
 * 첨부는 이미지여도 미리보기로 펼치지 않는다. 본문에 넣을 이미지는 본문의 이미지 문법으로
 * 넣고, 여기는 내려받을 것들의 목록으로만 둔다 — 전에는 이미지 첨부가 본문 아래에 크게
 * 펼쳐져 본문의 일부처럼 보였다.
 *
 * 주소가 http(s) 가 아니면 링크 없이 같은 모양의 줄로만 보여 준다 — 무엇이 첨부됐는지는 알 수 있게.
 */
export function AttachmentList({ attachments }: AttachmentListProps) {
  if (attachments.length === 0) return null

  return (
    <ul className="flex w-full flex-col gap-2">
      {attachments.map((attachment) => {
        const isFile = isFileAttachment(attachment)
        const href = isFile ? attachment.fileUrl : attachment.url
        const className = cn(ITEM_CLASS, isFile ? 'text-dusk-ink-100' : 'text-tag-info underline')
        const label = <AttachmentLabel attachment={attachment} isFile={isFile} />

        return (
          <li key={attachment.id}>
            <SafeExternalLink
              href={href}
              className={className}
              fallback={<div className={className}>{label}</div>}
            >
              {label}
            </SafeExternalLink>
          </li>
        )
      })}
    </ul>
  )
}
