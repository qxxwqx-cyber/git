import 'fake-indexeddb/auto'
import { test, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { db } from '../src/data/db.ts'
import {
  createProject, updateProject, listProjects, setArchived, deleteProject,
} from '../src/data/projects.ts'

beforeEach(() => db.projects.clear())
after(() => db.delete())

const input = { title: '  项目一  ', status: '未开始' }

test('首次打开数据库即包含三张表', async () => {
  assert.equal(db.verno, 1)
  assert.deepEqual([...db.backendDB().objectStoreNames], ['projects', 'stages', 'tasks'])
})

test('新建时清理名称，使用唯一 ID，重开后可以读取', async () => {
  const id = await createProject(input)
  assert.notEqual(id, await createProject(input))
  db.close()
  await db.open()
  const project = await db.projects.get(id)
  assert.equal(project.title, '项目一')
  assert.equal(project.archived, false)
  assert.equal(project.content, '')
  assert.equal(project.updatedAt, project.createdAt)
  assert.equal((await listProjects()).length, 2)
})

test('修改基本信息、清空日期，保留正文及创建时间', async () => {
  const id = await createProject({ ...input, startDate: '2026-12-12' })
  const { createdAt } = await db.projects.get(id)
  await db.projects.update(id, { content: '原正文' })
  await updateProject(id, { title: '改名', status: '复盘', startDate: '', endDate: '2026-12-31' })
  const [p] = await listProjects()
  assert.equal(p.title, '改名')
  assert.equal(p.status, '复盘')
  assert.equal(p.startDate, undefined)
  assert.equal(p.endDate, '2026-12-31')
  assert.equal(p.content, '原正文')
  assert.equal(p.createdAt, createdAt)
})

test('拒绝无效数据，允许同日开始结束', async () => {
  for (const patch of [
    { title: ' ' }, { status: '错误' }, { startDate: '2026-02-29' },
    { startDate: '2026-12-01', endDate: '2026-11-30' },
  ]) {
    await assert.rejects(createProject({ ...input, ...patch }))
  }
  assert.equal(await db.projects.count(), 0)
  await createProject({ ...input, startDate: '2026-12-01', endDate: '2026-12-01' })
})

test('归档可撤销，软删除后不能再编辑', async () => {
  const id = await createProject(input)
  await setArchived(id, true)
  assert.equal((await listProjects())[0].archived, true)
  await setArchived(id, false)
  assert.equal((await listProjects())[0].archived, false)
  await deleteProject(id)
  assert.deepEqual(await listProjects(), [])
  assert.ok((await db.projects.get(id)).deletedAt)
  await assert.rejects(updateProject(id, input))
  await assert.rejects(setArchived(id, false))
})
