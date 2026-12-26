import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createShelf } from '../src/shelf.js'

test('拒绝覆盖损坏索引，恢复后重新计算下一个编号', (t) => {
  const dir = tempDir(t)
  const index = join(dir, 'index.json')
  const shelf = createShelf({ dir, describe: async () => '' })
  for (const raw of ['{', '{}', '{"items":[{"id":1},{"id":1}]}']) {
    writeFileSync(index, raw)
    assert.throws(() => shelf.stats())
    assert.equal(readFileSync(index, 'utf8'), raw)
  }
  writeFileSync(index, JSON.stringify({ items: [{ id: 12 }], nextId: 1 }))
  assert.equal(shelf._load().nextId, 13)
})

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
