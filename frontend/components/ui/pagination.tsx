import * as React from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
  Loader2,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'

// ============================================
// TRADITIONAL PAGINATION COMPONENTS
// ============================================

function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<'li'>) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, 'size'> &
  React.ComponentProps<'a'>

function PaginationLink({
  className,
  isActive,
  size = 'icon',
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? 'page' : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({
          variant: isActive ? 'outline' : 'ghost',
          size,
        }),
        className,
      )}
      {...props}
    />
  )
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn('gap-1 px-2.5 sm:pl-2.5', className)}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn('gap-1 px-2.5 sm:pr-2.5', className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

// ============================================
// INFINITE SCROLL — HOOK + COMPOSABLE COMPONENTS
// ============================================

interface UseInfiniteScrollOptions {
  /** Called when the sentinel enters the viewport */
  onLoadMore: () => void
  /** Prevent triggering while a fetch is in flight */
  isLoading?: boolean
  /** Stop observing when there's nothing left to load */
  hasMore?: boolean
  /** Intersection threshold (0–1). Default 0.1 */
  threshold?: number
  /** Root margin passed to IntersectionObserver. Default '0px' */
  rootMargin?: string
}

/**
 * useInfiniteScroll
 *
 * Returns a `ref` to attach to your sentinel element.
 * When that element enters the viewport and conditions are met,
 * `onLoadMore` fires — guarded against double-calls with an in-flight ref.
 *
 * @example
 * const { sentinelRef } = useInfiniteScroll({ onLoadMore, isLoading, hasMore })
 * <InfiniteScrollSentinel ref={sentinelRef} />
 */
function useInfiniteScroll({
  onLoadMore,
  isLoading = false,
  hasMore = true,
  threshold = 0.1,
  rootMargin = '0px',
}: UseInfiniteScrollOptions) {
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  // Tracks whether a load is already in-flight at the ref level,
  // avoiding the one-render-cycle lag of the isLoading prop.
  const inFlightRef = React.useRef(false)

  React.useEffect(() => {
    // Reset the in-flight guard whenever loading finishes
    if (!isLoading) {
      inFlightRef.current = false
    }
  }, [isLoading])

  React.useEffect(() => {
    if (!hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry.isIntersecting && !isLoading && !inFlightRef.current) {
          inFlightRef.current = true
          onLoadMore()
        }
      },
      { threshold, rootMargin },
    )

    const el = sentinelRef.current
    if (el) observer.observe(el)

    return () => {
      if (el) observer.unobserve(el)
    }
    // Re-run whenever these change so the observer is always fresh.
    // sentinelRef.current is stable across renders — no need to include it.
  }, [hasMore, isLoading, onLoadMore, threshold, rootMargin])

  return { sentinelRef }
}

// ------------------------------------------------------------------
// InfiniteScrollSentinel
// The invisible div that sits at the bottom of your list.
// Attach the ref from useInfiniteScroll here.
// ------------------------------------------------------------------

type InfiniteScrollSentinelProps = React.ComponentProps<'div'>

/**
 * InfiniteScrollSentinel
 *
 * Drop this at the bottom of your scrollable list and attach
 * the ref returned by `useInfiniteScroll`.
 *
 * @example
 * <InfiniteScrollSentinel ref={sentinelRef} />
 */
const InfiniteScrollSentinel = React.forwardRef<
  HTMLDivElement,
  InfiniteScrollSentinelProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    aria-hidden="true"
    data-slot="infinite-scroll-sentinel"
    className={cn('h-4 w-full', className)}
    {...props}
  />
))
InfiniteScrollSentinel.displayName = 'InfiniteScrollSentinel'

// ------------------------------------------------------------------
// InfiniteScrollLoader
// Render this while isLoading is true.
// ------------------------------------------------------------------

type InfiniteScrollLoaderProps = React.ComponentProps<'div'> & {
  /** Number of skeleton items to show. Default 3 */
  count?: number
  /** Custom skeleton renderer. Receives index as parameter */
  renderSkeleton?: (index: number) => React.ReactNode
}

/**
 * InfiniteScrollLoader
 *
 * Shows skeleton loaders while more items are being fetched.
 * Render conditionally — the caller decides when it's visible.
 *
 * @example
 * // Default spinner
 * {isLoading && <InfiniteScrollLoader />}
 * 
 * @example
 * // Custom skeleton loaders
 * {isLoading && (
 *   <InfiniteScrollLoader
 *     count={5}
 *     renderSkeleton={(i) => <MyCustomSkeleton key={i} />}
 *   />
 * )}
 */
function InfiniteScrollLoader({
  className,
  children,
  count = 3,
  renderSkeleton,
  ...props
}: InfiniteScrollLoaderProps) {
  // If custom skeleton renderer is provided, use it
  if (renderSkeleton) {
    return (
      <div
        data-slot="infinite-scroll-loader"
        className={cn('w-full', className)}
        {...props}
      >
        {Array.from({ length: count }).map((_, index) => renderSkeleton(index))}
      </div>
    )
  }

  // If children are provided, use them
  if (children) {
    return (
      <div
        data-slot="infinite-scroll-loader"
        className={cn('flex items-center justify-center py-6', className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  // Default: show spinner
  return (
    <div
      data-slot="infinite-scroll-loader"
      className={cn('flex items-center justify-center py-6', className)}
      {...props}
    >
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      <span className="ml-2 text-sm text-muted-foreground">Loading…</span>
    </div>
  )
}

// ------------------------------------------------------------------
// InfiniteScrollEnd
// Render this when hasMore is false.
// ------------------------------------------------------------------

type InfiniteScrollEndProps = React.ComponentProps<'div'>

/**
 * InfiniteScrollEnd
 *
 * Shows when there are no more items to load.
 * Render conditionally — the caller decides when it's visible.
 *
 * @example
 * {!hasMore && <InfiniteScrollEnd />}
 */
function InfiniteScrollEnd({
  className,
  children,
  ...props
}: InfiniteScrollEndProps) {
  return (
    <div
      data-slot="infinite-scroll-end"
      className={cn('py-6 text-center', className)}
      {...props}
    >
      {children ?? (
        <p className="text-sm text-muted-foreground">You've reached the end</p>
      )}
    </div>
  )
}

// ============================================
// EXPORTS
// ============================================

export {
  // Traditional pagination
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  // Infinite scroll
  useInfiniteScroll,
  InfiniteScrollSentinel,
  InfiniteScrollLoader,
  InfiniteScrollEnd,
}