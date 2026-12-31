import { cleanLabel, createNote, listLabels } from './api.js'

const $ = (id) => document.getElementById(id)

;(async () => {
  const { pendingNotebook } = await chrome.storage.session.get('pendingNotebook')
  const { notebooks = [] } = await chrome.storage.local.get('notebooks')
  const name = notebooks.find((n) => n.id === pendingNotebook)?.name
  if (name) $('where').textContent = `In the notebook ${name}.`
})()

$('cancel').addEventListener('click', async () => {
  await chrome.storage.session.remove(['pending', 'pendingNotebook'])
  window.close()
})

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  $('create').disabled = true
  $('problem').hidden = true
  try {
    const { pending, pendingNotebook } = await chrome.storage.session.get(['pending', 'pendingNotebook'])
    if (!pending || !pendingNotebook) throw new Error('Nothing is waiting to be saved. Right-click the page again.')
    const { labels = {} } = await chrome.storage.local.get('labels')
    const label = cleanLabel($('name').value, labels[pendingNotebook] || [])
    if (!label) throw new Error('Please type a name for the label.')
    await createNote(pendingNotebook, pending, label)
    await chrome.storage.session.remove(['pending', 'pendingNotebook'])
    await listLabels()
    chrome.runtime.sendMessage('rebuild')
    chrome.notifications.create({ type: 'basic', iconUrl: 'icons/128.png', title: 'Saved to AbleMemo', message: `Saved under your new label ${label}.` })
    window.close()
  } catch (err) {
    $('problem').textContent = `Problem: ${err.message}`
    $('problem').hidden = false
    $('create').disabled = false
  }
})
