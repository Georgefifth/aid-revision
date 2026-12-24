import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/newsreader/index.css'
import '../design/tokens.css'
import './style.css'
import {createIcons, Layers2, LockKeyhole, FileSearch, FileText, FilePenLine, ArrowRight, Pencil} from 'lucide'
import {compare,money} from './compare.js'

createIcons({icons:{Layers2, LockKeyhole, FileSearch, FileText, FilePenLine, ArrowRight, Pencil}})
const get = selector => document.querySelector(selector)
const [original,revised] = document.querySelectorAll('textarea')
const form = get('form')
const check = get('input')
const entry = get('#entry')
const report = get('#report')
const error = get('#error')
const sample = ['Pell Grant estimated $3,200\nCampus Grant $1,000','Pell Grant canceled $3,200\nPell Grant actual $3,200\nCampus Grant $700']

function add(parent,tag,text,className) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text) el.textContent = text
  parent.append(el)
  return el
}
function amount(award) {
  return award ? money(award.cents) : 'Not listed'
}
function drawRow(parent,row) {
  const details = add(parent,'details')
  const summary = add(details,'summary')
  const title = add(summary,'div')
  add(title,'strong',row.name)
  add(title,'small',row.status)
  for (const award of [row.before,row.after]) {
    const value = add(summary,'div',amount(award),'value')
    add(value,'small',award?.status)
  }
  add(summary,'strong',!row.before || !row.after ? 'Check' : row.delta ? (row.delta < 0 ? '−' : '+') + money(Math.abs(row.delta)) : '$0',row.delta < 0 ? 'loss' : 'difference')
  const body = add(details,'div',null,'body')
  const proof = add(body,'div',null,'pair')
  for (const [name,award] of [['Original offer',row.before],['Revised offer',row.after]]) {
    const box = add(proof,'div')
    add(box,'small',name)
    add(box,'p',award?.lines.join('\n') ?? 'Not listed')
  }
  const description = award => award ? amount(award) + ' (' + award.status + ')' : 'not listed'
  const question = add(body, 'p', 'Could you confirm my ' + row.name +
    ' for this term? The original offer shows ' + description(row.before) +
    ' and the revision shows ' + description(row.after) + '. How does this affect my aid?')
  const button = add(body,'button','Copy question')
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(question.textContent)
      button.textContent = 'Copied'
    } catch {
      window.getSelection().selectAllChildren(question)
      button.textContent = 'Select and copy above'
    }
  }
}

function showReport() {
  try {
    const rows = compare(original.value,revised.value)
    const groups = get('#groups')
    groups.replaceChildren()
    const grants = rows.filter(row => row.kind === 'Grants')
    const total = grants.reduce((sum,row) => sum + row.delta,0)
    const unmatched = rows.some(row => !row.before || !row.after)
    const heading = document.createElement('h1')
    heading.tabIndex = -1
    get('#result-title').replaceChildren(heading)
    heading.textContent = unmatched ? 'Check missing or renamed awards' : !grants.length ? 'No grants listed' : total === 0 ? 'Grant total unchanged' :
      money(Math.abs(total)) + (total < 0 ? ' less' : ' more') + ' in grants'
    get('#context').textContent = original.value === sample[0] && revised.value === sample[1] ? 'Example comparison' : 'Your comparison'
    for (const type of ['Grants','Loans','Work-study']) {
      const items = rows.filter(row => row.kind === type)
      if (!items.length) continue
      const group = add(groups,'div',null,'group')
      const head = add(group,'div',null,'columns')
      for (const label of [type,'Original','Revised','Change']) add(head,'span',label)
      items.forEach(row => drawRow(group,row))
    }
    get('#guidance').textContent = unmatched ? 'Check that award names match and both offers are complete. Edit offers to resolve unmatched lines.' : 'Open an award to check both letters and copy a question.'
    entry.remove()
    report.hidden = false
    heading.focus()
    window.scrollTo(0,0)
  } catch (problem) {
    error.textContent = problem.message
    setTimeout(() => {
      if (report.hidden && error.textContent) error.scrollIntoView({block:'nearest'})
    }, 400)
  }
}
function update() {
  error.textContent = ''
  get('.primary').disabled = !check.checked || !original.value.trim() || !revised.value.trim()
}
form.oninput = update
form.onreset = () => {
  get('#groups').replaceChildren()
  check.checked = false
  get('.primary').disabled = true
  error.textContent = ''
}
form.onsubmit = event => {
  event.preventDefault()
  showReport()
}
get('#example').onclick = () => {
  const occupied = original.value || revised.value
  if (occupied && !window.confirm('Replace your entries with example offers?')) return
  ;[original.value,revised.value] = sample
  check.checked = true
  update()
  showReport()
}
get('#edit').onclick = () => {
  report.before(entry)
  report.hidden = true
  get('#result-title').replaceChildren()
  original.focus()
}
