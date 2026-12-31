import { cleanLabel, createNote, createNotebook, listLabels, listNotebooks } from './api.js'

const $ = (id) => document.getElementById(id)

$('cancel').addEventListener('click', async () => {
  await chrome.storage.session.remove('pending')
  window.close()
})

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const name = $('name').value.trim()
  if (!name) return
  $('create').disabled = true
  $('problem').hidden = true
  try {
    const { pending } = await chrome.storage.session.get('pending')
    const notebook = await createNotebook(name)
    const label = cleanLabel($('label').value)
    if (pending) await createNote(notebook.id, pending, label)
    await chrome.storage.session.remove('pending')
    await listNotebooks()
    await listLabels()
    chrome.runtime.sendMessage('rebuild')
    chrome.notifications.create({ type: 'basic', iconUrl: 'icons/128.png', title: 'Saved to AbleMemo', message: label ? `Saved in your new notebook ${name}, under ${label}.` : `Saved in your new notebook ${name}.` })
    window.close()
  } catch (err) {
    $('problem').textContent = `Problem: ${err.message}`
    $('problem').hidden = false
    $('create').disabled = false
  }
})
