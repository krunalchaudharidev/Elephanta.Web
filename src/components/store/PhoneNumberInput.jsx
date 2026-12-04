export function getPhoneNumberDigits(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  const nationalDigits =
    digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits
  return nationalDigits.slice(0, 10)
}

function formatPhoneNumber(value) {
  const localDigits = getPhoneNumberDigits(value)
  if (localDigits.length <= 3) {
    return localDigits
  }

  if (localDigits.length <= 6) {
    return `(${localDigits.slice(0, 3)}) ${localDigits.slice(3)}`
  }

  return `(${localDigits.slice(0, 3)}) ${localDigits.slice(3, 6)}-${localDigits.slice(6)}`
}

export default function PhoneNumberInput({
  id = 'phone-number',
  name = 'phone',
  value,
  onValueChange,
  label = 'Phone Number',
  required = false,
  labelClassName = 'mb-2 block text-xs font-medium text-[#353a35]',
  inputClassName = 'w-full rounded-md border border-[#e6ded4] bg-white px-3 py-3 text-sm text-[#172923] outline-none transition placeholder:text-[#aaa198] focus:border-[#a77b4c] focus:ring-2 focus:ring-[#a77b4c]/10',
  icon,
  error,
}) {
  const errorId = `${id}-error`

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClassName}>
        {label}{required && <span className="ml-1 text-red-600">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B948D]">
            {icon}
          </span>
        )}
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={formatPhoneNumber(value)}
          onChange={(event) => onValueChange(formatPhoneNumber(event.target.value))}
          placeholder="(XXX) XXX-XXXX"
          maxLength={14}
          pattern="[0-9() -]{7,14}"
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={inputClassName}
        />
      </div>
      {error && <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
