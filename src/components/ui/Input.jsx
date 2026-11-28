import React from 'react'

export const Input = ({
  label,
  id,
  name,
  type = 'text',
  placeholder = '',
  value,
  onChange,
  onBlur,
  error,
  touched,
  icon: Icon,
  prefix,
  helperText,
  disabled = false,
  className = '',
  required = false,
  ...props
}) => {
  const hasError = Boolean(touched && error)

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label 
          htmlFor={id || name} 
          className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center justify-between"
        >
          <span>
            {label} {required && <span className="text-google-red">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {prefix && (
          <span className="absolute left-3.5 text-sm font-extrabold text-slate-500 dark:text-slate-400 select-none">
            {prefix}
          </span>
        )}

        <input
          id={id || name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={`
            w-full rounded-xl text-sm transition-all duration-150 font-medium
            bg-white dark:bg-slate-900
            text-slate-900 dark:text-white
            border-2 ${hasError 
              ? 'border-google-red focus:ring-2 focus:ring-google-red/20' 
              : 'border-slate-300 dark:border-slate-700 focus:border-burgundy-600 dark:focus:border-gold-400 focus:ring-2 focus:ring-burgundy-600/20 dark:focus:ring-gold-400/20'}
            focus:outline-none
            shadow-sm
            ${Icon ? 'pl-10' : prefix ? 'pl-12' : 'pl-3.5'}
            pr-3.5 py-2.5
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          {...props}
        />
      </div>

      {hasError ? (
        <span className="text-xs text-google-red font-bold animate-fadeIn">
          {error}
        </span>
      ) : helperText ? (
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {helperText}
        </span>
      ) : null}
    </div>
  )
}
