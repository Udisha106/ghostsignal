import type { ReactNode } from 'react'

type QRContainerProps = {
  title: string
  caption?: string
  placeholder?: string
  children?: ReactNode
}

export function QRContainer({
  title,
  caption,
  placeholder = 'QR code appears here',
  children,
}: QRContainerProps) {
  return (
    <figure className="rounded-lg border border-ink-700 bg-ink-900 p-4">
      <figcaption className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-200">
        {title}
      </figcaption>
      <div className="mx-auto flex aspect-square w-full max-w-72 items-center justify-center rounded-md bg-white p-4">
        {children ?? (
          <span className="text-center font-mono text-xs text-ink-800">
            {placeholder}
          </span>
        )}
      </div>
      {caption && <p className="mt-3 text-center text-xs text-ink-400">{caption}</p>}
    </figure>
  )
}