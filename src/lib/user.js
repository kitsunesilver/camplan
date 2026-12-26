export function getUserName(user) {
  const metadata = user?.user_metadata ?? {}
  const fullName = metadata.full_name || metadata.name
  if (typeof fullName === 'string' && fullName.trim()) return fullName.trim()
  if (user?.email) return user.email.split('@')[0]
  return 'Planner'
}

export function getInitials(name) {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'CP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
