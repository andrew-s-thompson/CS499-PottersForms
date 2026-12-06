import { Link, useNavigate } from 'react-router'
import { useState } from 'react'

// main list and admin list should be the same, just different pages and heading/prompt
function FormList({ forms, loading, heading, prompt, basePath, onCreate }) {
  const navigate = useNavigate()
  async function createForm(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    // Using regex format, this should eliminate whitespace, turn it into dashes, and remove trailing/leading dashes.
    // Built the regex from examples online (https://stackoverflow.com/questions/1053902/how-to-convert-a-title-to-a-url-slug-in-jquery, https://stackoverflow.com/questions/1162529/javascript-replace-regex)
    // Asked AI to check the regex, and it helped me fix up the last replace, because I couldn't get the starting/trailing dashes gone at first.
    const formId = data.get('title').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') 
    if (!formId) {
      alert("The title needs to have letters/numbers to be valid.")
      return
    }
    if (forms.filter(f => f.formId === formId).length > 0) {
      alert('A form with a similar title (and ID) already exists.')
      return
    }
    const form = { formId: formId, version: 1, title: data.get('title'), description: '', anonymous: false, participantKeys: [], fields: [] }
    if (await onCreate(form)) navigate(`${basePath}/${formId}`)
  }
  return (
    <section className="panel">
      <h1>{heading}</h1>
      {onCreate &&
      <>
        <p>To create a new form, the title must include letters/numbers:</p>
        <form className="edit-row" onSubmit={createForm}>
          {/* <input name="formId" placeholder="form-id" pattern="[a-z0-9-]+" title="Lowercase letters, numbers and dashes" required /> */}
          
          <br></br>
          <input name="title" placeholder="Title" aria-label="New form title" required />
          <button type="submit" className="primary">New form</button>
        </form>
        </>
        }
      <p>
        {loading ? 'Loading forms...'
          : forms.length === 0 ? 'No forms have loaded'
          : prompt}
      </p>
      {forms.map(form =>
        <Link key={form.formId} to={`${basePath}/${form.formId}`} className="form-card">
          <span className="form-card-title">{form.title}</span>
          <span className="form-card-description">{form.description}</span>
        </Link>
      )}
    </section>
  )
}

export default FormList
