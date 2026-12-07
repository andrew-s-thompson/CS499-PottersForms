import { useRef } from 'react'
import { useParams, Link } from 'react-router'
import SignatureCanvas from 'react-signature-canvas'

function FormPage({ forms, loading }) {
  const { formId } = useParams()
  const form = forms.find(f => f.formId === formId)
  const signatures = useRef({})
  if (loading) {
    return <section className="panel"><p>Loading form...</p></section>
  }
  if (!form) {
    return (
      <section className="panel">
        <h2>Form Not Found</h2>
        <Link to="/forms" className="back-link">All forms</Link>
      </section>
    )
  }
    async function submitForm(e) {
    e.preventDefault()
    // same structure as before, but uses key value pairs to store the answers in an object so they can be sent
    // for this function I used information from https://stackoverflow.com/questions/1168807/how-can-i-add-a-key-value-pair-to-a-javascript-object and https://stackoverflow.com/questions/29775797/fetch-post-json-data to figure out how to change the code from the previous structure to just turn the values into a javascript object so they can be sent to the backend.
    // used the signature component toDataURL() to return the drawing as a string base64 https://github.com/agilgur5/react-signature-canvas#api
    // This is one of the most confusing parts for me, figuring out exactly how the submission can submit especially because each form is conditional and not the exact same number of elements.
    // Most of the submission/backend structure is based on task-manager-2, but i've spent lots of time looking into how to do this conditional submission.
    const answers = { }
    form.fields.filter(field => field.type !==  'label').forEach( field => {
      const pad = signatures.current[field.key]
      answers[field.key] = field.type === 'boolean' ? document.getElementById(field.key).checked
        : field.type === 'signature' ? (pad.isEmpty() ? '' : pad.toDataURL())
        : document.getElementById(field.key).value
    })
    if (!window.confirm('Are you sure you would like to submit?')) {
      return
    }
    try {
    const response = await fetch(`/api/forms/${form.formId}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers })
    })
    if (!response.ok) {
      const body = await response.json()
      return alert(body.error)
    }
    alert('Your answers were saved.')
    e.target.reset()
    Object.values(signatures.current).forEach(signature => signature.clear())
  }
  catch {
    alert("No response from server, so try again.")
  }
  }

  // These display fields go through an if then else chain to display the correct input type based on the input form payload. 
  // Eventually, I might be able to turn every single form type into a reusable component, if they start to have more individual functionality.
  const displayFields = form.fields.map(field =>
    field.type === 'label'
      ? <p key={field.key} className="form-text">{field.label}</p>
      : <div key={field.key}>
          <label htmlFor={field.key}>{field.label}</label>
          {field.type === 'select'
      ? <select id={field.key} required={field.required}>
          {field.options.map(option =>
            <option key={option.trim()}>{option.trim()}</option>
          )}
        </select>
      : field.type === 'date'
      ? <input type="date" id={field.key} required={field.required} />
      : field.type === 'longtext'
      ? <textarea id={field.key} required={field.required} />
      : field.type === 'email'
      ? <input type="email" id={field.key} required={field.required} />
      : field.type === 'number'
      ? <input type="number" id={field.key} required={field.required} />
      : field.type === 'boolean'
      ? <input type="checkbox" id={field.key} required={field.required} />
      : field.type === 'phone'
      ? <input type="tel" id={field.key} required={field.required} pattern="[\-\.\(\) ]*(?:[0-9][\-\.\(\) ]*){10}" /> // frontend check for the phone number
      : field.type === 'signature'
      ? <>
          <SignatureCanvas
            ref={el => { signatures.current[field.key] = el }}
            canvasProps={{ id: field.key, className: 'signature-box' }} />
          <button type="button" onClick={() => signatures.current[field.key].clear()}>Clear</button>
        </>
      : <input type="text" id={field.key} required={field.required} />}
        </div>
  )
  return (
    <section className="panel form-page">
      <Link to="/forms" className="back-link">All forms</Link>
      <h1>{form.title}</h1>
      <p>{form.description}</p>
      <form onSubmit={submitForm}>
        {displayFields}
        <br></br>
        <button type="submit" className="primary">Submit</button>
      </form>
    </section>
  )
}

export default FormPage