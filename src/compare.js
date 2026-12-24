export const money = cents => (cents / 100).toLocaleString('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0
})

function readRows(input, version) {
  const funds = new Map()
  for (const [index, raw] of input.split(/\r?\n/).entries()) {
    const line = raw.trim()
    if (!line) continue
    const fail = reason => { throw new Error(version + ' offer, line ' + (index + 1) + ' — ' + reason) }
    const match = line.match(/^([^$]+?)\s*\$\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)\s*(\(?\s*(?:actual|final|estimated|cancelled|canceled|confirmed)?\s*\)?)$/i)
    if (!match || /\d|[-+()]\s*$/.test(match[1].trim().replace(/\((actual|final|estimated|cancelled|canceled|confirmed)\)$/i,''))) {
      fail('Use one name and one dollar amount, like State Grant $900.')
    }
    if (/[$−]|[−–—]\s*$/.test(match[1].trim())) fail('Check the sign of the amount.')
    const label = match[1] + ' ' + match[3]
    const types = [/\b(grants?|scholarships?|pell)\b/i, /\bloans?\b/i, /\bwork[- ]study\b/i]
    const codes = types.map(pattern => pattern.test(label))
    if (codes.filter(Boolean).length !== 1 || /\b(total|subtotal|balance|refund|disbursed|declined|rejected|pending|removed|reversed|void|fall|spring|semester|annual|winter|summer|per|withdrawn|inactive|denied|expired|cancel|unavailable)\b/i.test(label)) {
      fail('Enter an individual grant, scholarship, loan or work-study award with its current status.')
    }
    const kind = ['Grants','Loans','Work-study'][codes.indexOf(true)]
    const canceled = /\bcancell?ed\b/i.test(label)
    const estimated = /\bestimat(?:e|ed)\b/i.test(label)
    const confirmed = /\b(actual|final|confirmed)\b/i.test(label)
    if (estimated && confirmed) fail('Choose either estimated or actual for this award.')
    const name = label.replace(/\b(estimated?|actual|final|confirmed|cancell?ed)\b/gi,'').replace(/[():–—]/g,' ').replace(/\s+/g,' ').trim()
    const key = name.toLowerCase().replace(/^federal pell(?: grant)?$|^pell(?: grant)?$/, 'pell grant')
    const row = funds.get(key) ?? { name, kind, cents: 0, status: 'Canceled', lines: [] }
    row.lines.push(line)
    if (!canceled) {
      if (row.status !== 'Canceled') fail('Duplicate active award. Keep one active line for ' + name + '.')
      row.status = estimated ? 'Estimated' : confirmed ? 'Actual' : 'Listed'
      row.cents = Math.round(Number(match[2].replaceAll(',','')) * 100)
      if (!Number.isSafeInteger(row.cents) || row.cents > 10000000000) fail('Check the dollar amount.')
    }
    funds.set(key,row)
  }
  if (!funds.size) throw new Error('Enter at least one award in the ' + version.toLowerCase() + ' offer.')
  return funds
}

export function compare(original, revised) {
  const left = readRows(original,'Original')
  const right = readRows(revised,'Revised')
  const keys = new Set([...left.keys(),...right.keys()])
  const rows = Array.from(keys, key => {
    const before = left.get(key)
    const after = right.get(key)
    const { name, kind } = before ?? after
    const delta = (after?.cents ?? 0) - (before?.cents ?? 0)
    const status = !before ? 'New listing' : !after ? 'Missing from revision' :
      delta ? 'Amount changed' : before.status !== after.status ? 'Status changed' : 'Unchanged'
    return {name,kind,before,after,delta,status}
  })
  return rows.sort((a,b) => Math.abs(b.delta) - Math.abs(a.delta))
}
