import clsx from 'clsx'
import { initials } from '@/utils/format'
import type { User } from '@/types/user'

export function Avatar({ user, size = 'md' }: { user: Pick<User, 'name' | 'avatarColor'>; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = { sm: 'h-6 w-6 text-[10px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm' }[size]
  return (
    <span
      className={clsx('inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white', user.avatarColor, sizeClasses)}
      title={user.name}
    >
      {initials(user.name)}
    </span>
  )
}
