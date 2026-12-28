import CategoryArt from '@/components/CategoryArt'
import { categoryInfo } from '@/lib/categories'

// Empty, error and gate states share one layout: drawing, one line, one action.
export default function Notice({ art, title, children, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center">
      <div className="mb-6 rounded-2xl p-6" style={{ background: categoryInfo(art).tint }}>
        <CategoryArt category={art} className="h-28 w-36" />
      </div>
      <h2 className="text-2xl font-extrabold">{title}</h2>
      {children && <p className="mt-2 text-[17px] text-ink-soft">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <span className="sr-only">{label}</span>
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-maroon" />
    </div>
  )
}
