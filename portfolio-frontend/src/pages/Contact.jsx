import { useState } from 'react'
import { FiMapPin, FiPhone, FiMail, FiGithub, FiLinkedin, FiSend, FiCheck } from 'react-icons/fi'
import PageHeader from '../components/common/PageHeader'
import Button from '../components/common/Button'
import useReveal from '../hooks/useReveal'
import { useProfile } from '../context/ProfileContext'
import api from '../services/api'
import './Contact.css'

const EMPTY = { nom: '', email: '', sujet: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form) {
  const errors = {}
  if (!form.nom.trim()) errors.nom = 'Indiquez votre nom.'
  if (!form.email.trim()) errors.email = 'Indiquez votre adresse email.'
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Cette adresse email semble invalide.'
  if (!form.sujet.trim()) errors.sujet = 'Indiquez l’objet de votre message.'
  if (form.message.trim().length < 10) errors.message = 'Votre message doit contenir au moins 10 caractères.'
  return errors
}

function Field({ label, name, error, children }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error && (
        <p className="field__error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function Contact() {
  const ref = useReveal()
  const { profile } = useProfile()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [serverMessage, setServerMessage] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setStatus('sending')
    setServerMessage('')
    try {
      await api.post('/messages', {
        nom: form.nom.trim(),
        email: form.email.trim(),
        sujet: form.sujet.trim(),
        message: form.message.trim()
      })
      setForm(EMPTY)
      setStatus('sent')
    } catch (err) {
      const data = err.response?.data
      if (data?.fieldErrors) setErrors(data.fieldErrors)
      setServerMessage(data?.message || 'L’envoi a échoué. Vérifiez votre connexion et réessayez.')
      setStatus('error')
    }
  }

  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined
  })

  return (
    <div ref={ref}>
      <PageHeader title="Contact" description="Une question, une proposition de stage ou de collaboration ? Écrivez-moi, je réponds rapidement." />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container contact">
          <div className="contact__form" data-reveal="up">
            {status === 'sent' ? (
              <div className="contact__done" role="status">
                <span className="contact__done-icon" aria-hidden="true">
                  <FiCheck size={22} />
                </span>
                <h2>Message envoyé</h2>
                <p>Merci pour votre message, je vous répondrai dès que possible.</p>
                <Button variant="secondary" size="sm" onClick={() => setStatus('idle')}>
                  Envoyer un autre message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="contact__row">
                  <Field label="Nom" name="nom" error={errors.nom}>
                    <input type="text" autoComplete="name" {...fieldProps('nom')} />
                  </Field>
                  <Field label="Email" name="email" error={errors.email}>
                    <input type="email" autoComplete="email" {...fieldProps('email')} />
                  </Field>
                </div>
                <Field label="Objet" name="sujet" error={errors.sujet}>
                  <input type="text" {...fieldProps('sujet')} />
                </Field>
                <Field label="Message" name="message" error={errors.message}>
                  <textarea rows={6} {...fieldProps('message')} />
                </Field>

                {status === 'error' && (
                  <p className="contact__alert" role="alert">
                    {serverMessage}
                  </p>
                )}

                <Button type="submit" disabled={status === 'sending'} icon={<FiSend size={16} />}>
                  {status === 'sending' ? 'Envoi en cours…' : 'Envoyer le message'}
                </Button>
              </form>
            )}
          </div>

          <aside className="contact__info" data-reveal="up" aria-label="Coordonnées">
            <h2>Coordonnées</h2>
            <ul>
              {profile?.email && (
                <li>
                  <FiMail size={18} aria-hidden="true" />
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </li>
              )}
              {profile?.phone && (
                <li>
                  <FiPhone size={18} aria-hidden="true" />
                  <a href={`tel:${profile.phone.replace(/\s+/g, '')}`}>{profile.phone}</a>
                </li>
              )}
              {profile?.address && (
                <li>
                  <FiMapPin size={18} aria-hidden="true" />
                  <span>{profile.address}</span>
                </li>
              )}
              {profile?.githubUrl && (
                <li>
                  <FiGithub size={18} aria-hidden="true" />
                  <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
              )}
              {profile?.linkedinUrl && (
                <li>
                  <FiLinkedin size={18} aria-hidden="true" />
                  <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </aside>
        </div>
      </section>
    </div>
  )
}
