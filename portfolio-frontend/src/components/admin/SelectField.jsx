import './FormField.css'

export default function SelectField({ label, name, value, onChange, options, required = false, error }) {
  return (
    <div className="admin-form-field">
      <label htmlFor={name}>
        {label}
        {required && <span className="admin-form-field__required">*</span>}
      </label>
      <select id={name} name={name} value={value ?? ''} onChange={onChange} aria-invalid={!!error}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span className="admin-form-field__error">{error}</span>}
    </div>
  )
}
