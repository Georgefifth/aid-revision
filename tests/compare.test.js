import test from 'node:test'
import assert from 'node:assert/strict'
import { compare } from '../src/compare.js'
test('distinguishes status changes from reductions', () => {
  const rows = compare('State Grant estimated $900\nAccess Scholarship $800','State Grant actual $900\nAccess Scholarship $620')
  assert.equal(rows[0].delta,-18000)
  assert.equal(rows[1].status,'Status changed')
})
test('canceled estimate is retained only as evidence', () => {
  const [row] = compare('Pell Grant estimated $3,200','Pell Grant canceled $3,200\nPell Grant actual $3,200')
  assert.equal(row.delta,0)
  assert.equal(row.after.lines.length,2)
})
test('rejects ambiguous rows', () => {
  for (const bad of ['Award $4','Grant $3 $4','Grant $3\nGrant $3','Total Grants $900','Grant -$200','Grant $5,55']) {
    assert.throws(() => compare('Grant $30',bad))
  }
})
test('separates borrowing and calculates integer cents', () => {
  const [row] = compare('Direct Loan $400.65','Direct Loan $500.16')
  assert.equal(row.kind,'Loans')
  assert.equal(row.delta,9951)
})

test('missing and renamed funds require review', () => {
  const rows = compare('Campus Grant $500', 'University Grant $500')
  assert.deepEqual(rows.map(row => row.status), ['Missing from revision', 'New listing'])
})

test('a status-only update leaves the award amount intact', () => {
  const [row] = compare('Federal Pell Grant (estimated) $3,200', 'Pell Grant $3,200 actual')
  assert.equal(row.delta, 0)
  assert.equal(row.status, 'Status changed')
})
