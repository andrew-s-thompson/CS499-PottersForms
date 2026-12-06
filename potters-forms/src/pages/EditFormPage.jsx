import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router'

function EditFormPage({ forms, loading, onSave, onDelete }) {
  const { formId } = useParams()
  const navigate = useNavigate()
  // edits are kept in a local draft and only sent to the server when Submit is clicked
  const [draft, setDraft] = useState(null)
  const [message, setMessage] = useState('')
  const saved = forms.find(f => f.formId === formId)
  // this will show unsaved edits if they exist, otherwise just the saved version
  const form = draft ? draft : saved
  if (loading) {
    return <section className="panel"><p>Loading form...</p></section>
  }
  if (!form) {
    return (
      <section className="panel">
        <h2>Form Not Found</h2>
        <Link to="/admin" className="back-link">All forms</Link>
      </section>
    )
  }
  function changeFields(fields) {
    setDraft({ ...form, fields: fields })
    setMessage('')
  }
  function removeItem(key) {
    changeFields(form.fields.filter(f => f.key !== key))
  }
  function editItem(key, newLabel) {
    changeFields(form.fields.map(f => f.key === key ? { ...f, label: newLabel } : f))
  }
  function editOptions(key, options) {
    changeFields(form.fields.map(f => f.key === key ? { ...f, options: options } : f))
  }
  function editRequired(key, required) {
    changeFields(form.fields.map(f => f.key === key ? { ...f, required: required } : f))
  }
  function editDescription(description) {
    setDraft({ ...form, description: description })
    setMessage('')
  }
  // the options box is comma separated options, and I found this reference to help explain how to go about that: https://bobbyhadz.com/blog/javascript-split-remove-empty-elements
  // trim each option first https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim
  function cleanOptions(options) {
    return options.map(option => option.trim()).filter(option => option)
  }
  async function submitForm() {
    const cleanedFields = form.fields.map(f => ({ ...f, options: cleanOptions(f.options) }))
    if (await onSave({ ...form, fields: cleanedFields })) {
      setDraft(null)
      setMessage('Changes saved.')
    }
  }
  async function deleteForm() {
    // confirming the delete (design heuristic woo)- from https://stackoverflow.com/questions/52034868/confirm-window-in-react
    if (!window.confirm(`Delete "${form.title}"? This cannot be undone.`)) return
    if (await onDelete(form.formId)) navigate('/admin')
  }
  function addField(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    const key = data.get('label').toLowerCase().trim().replace(/\W+/g, '_')
    if (form.fields.filter(f => f.key === key).length > 0) {
      setMessage('A field with that label already exists.')
      return
    }
    changeFields([...form.fields, { key: key, label: data.get('label'), type: data.get('type'), required: false, options: [], exclude: false }])
    e.target.reset()
  }
  function renderItems(field, key) {
    return (
      <div key={key} className="edit-row">
        {field.type === 'label'
          ? <textarea aria-label={`Text for ${field.label}`} value={field.label} onChange={(e) => editItem(key, e.target.value)} />
          : <input type="text" aria-label={`Label for ${field.label}`} value={field.label} onChange={(e) => editItem(key, e.target.value)} />}
        {field.type === 'select' &&
          <input type="text" aria-label={`Options for ${field.label} should be comma separated`} value={field.options.join(',')} onChange={(e) => editOptions(key, e.target.value.split(','))} />}
        {/* shown on every field to keep this simple: it has no effect on label blocks, and signature pads aren't checked by the browser yet */}
        <label>
          <input type="checkbox" aria-label={`${field.label} is required`} checked={field.required} onChange={(e) => editRequired(key, e.target.checked)} />
          Required
        </label>
        <button type="button" aria-label={`Remove ${field.label}`} onClick={() => removeItem(key)}>Remove</button>
      </div>
    )
  }
  const displayFields = form.fields.map(field => renderItems(field, field.key))
  return (
    <section className="panel form-page">
      <Link to="/admin" className="back-link">All forms</Link>
      <h1>{form.title}</h1>
      <textarea aria-label="Form description" placeholder="Description" value={form.description} onChange={(e) => editDescription(e.target.value)} />
      {displayFields}
      <form className="edit-row" onSubmit={addField}>
        <input name="label" placeholder="Label" aria-label="New field label" required />
        <select name="type" aria-label="New field type">
          {['text', 'longtext', 'date', 'number', 'phone', 'email', 'select', 'boolean', 'signature', 'label'].map(type =>
            <option key={type}>{type}</option>
          )}
        </select>
        <button type="submit">Add field</button>
      </form>
      <br></br>
      <button className="primary" onClick={submitForm} disabled={!draft}>Submit</button>
      <button type="button" onClick={deleteForm}>Delete form</button>
      {message && <p>{message}</p>}
    </section>
  )
}

export default EditFormPage
