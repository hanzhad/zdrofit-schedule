import type { FC, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from './cn'

type ButtonProps = {
  variant?: 'primary' | 'ghost' | 'subtle'
  size?: 'sm' | 'md'
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>

const Button: FC<ButtonProps> = (props) => {
  const { variant = 'primary', size = 'md', className, children, ...rest } = props
  const base =
    'font-semibold font-sans rounded-lg transition-all active:scale-[0.97] disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-accent text-white hover:opacity-90 disabled:opacity-30',
    ghost: 'bg-surface border border-border2 text-muted hover:text-text hover:bg-sh',
    subtle: 'bg-sh text-dim',
  }

  const sizes = {
    sm: 'text-[13px] px-4 py-1.5',
    md: 'text-[15px] px-6 py-2.5',
  }

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </button>
  )
}

export default Button
