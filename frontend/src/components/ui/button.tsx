import { ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import Link from 'next/link'

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'href'> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  href?: string
  icon?: React.ReactNode
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  href,
  icon,
  children,
  ...props
}: ButtonProps) {
  const baseStyles = 'rounded-full font-semibold transition-all duration-300 inline-flex items-center justify-center gap-2'
  
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-primary-hover hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40',
    secondary: 'bg-gray-200 text-gray-700 border border-gray-300 hover:bg-gray-300 hover:-translate-y-0.5',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }
  
  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-8 py-4 text-lg',
    lg: 'px-10 py-5 text-xl',
  }

  const classes = clsx(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    className
  )

  if (href) {
    return (
      <Link href={href} className={classes}>
        {icon}
        {children}
      </Link>
    )
  }

  return (
    <button className={classes} {...props}>
      {icon}
      {children}
    </button>
  )
}
