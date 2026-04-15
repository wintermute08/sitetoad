import { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

const variantClasses = {
  primary:
    'bg-[#171717] text-white hover:bg-[#383838] disabled:opacity-40',
  secondary:
    'bg-white text-[#171717] disabled:opacity-40 hover:bg-[#fafafa]',
  ghost:
    'bg-transparent text-[#171717] hover:bg-[#f2f2f2] disabled:opacity-40',
  danger:
    'bg-[#171717] text-white hover:bg-red-700 disabled:opacity-40',
}

const sizeClasses = {
  sm: 'h-7 px-3 text-[13px]',
  md: 'h-8 px-3.5 text-[13px]',
  lg: 'h-10 px-5 text-sm',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const shadowClass =
    variant === 'secondary'
      ? ''
      : ''

  return (
    <button
      {...props}
      disabled={disabled}
      style={
        variant === 'secondary'
          ? { boxShadow: 'rgb(235,235,235) 0px 0px 0px 1px' }
          : undefined
      }
      className={`
        inline-flex items-center justify-center gap-1.5 font-medium rounded-[6px]
        transition-colors duration-150
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsla(212,100%,48%,1)] focus-visible:ring-offset-1
        disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${shadowClass}
        ${className}
      `}
    >
      {children}
    </button>
  )
}
