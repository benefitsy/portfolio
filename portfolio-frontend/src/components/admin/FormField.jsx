import './FormField.css'

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  textarea = false,
  rows = 4,
  required = false
}) {
  const Component = textarea ? 'textarea' : 'input'

  return (
    <div className="admin-form-field">
      <label htmlFor={name}>
        {label}
        {required && <span className="admin-form-field__required">*</span>}
      </label>
      <Component
        id={name}
        name={name}
        type={textarea ? undefined : type}
        rows={textarea ? rows : undefined}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={!!error}
      />
      {error && <span className="admin-form-field__error">{error}</span>}
    </div>
  )
}
