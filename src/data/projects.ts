import { nanoid } from 'nanoid'
import { db } from './db.ts'
import type { ID, Project } from './models.ts'

export const statuses = ['未开始', '进行中', '复盘', '完成'] as const
export type ProjectInput = Pick<Project, 'title' | 'status' | 'startDate' | 'endDate'>

function validateDate(value?: string) {
  if (!value) return undefined
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000') ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
    throw new Error('请输入有效日期')
  }
  return value
}

function validate(input: ProjectInput): ProjectInput {
  const title = input.title.trim()
  if (!title) throw new Error('请输入项目名称')
  if (!statuses.includes(input.status)) throw new Error('请选择项目状态')
  const startDate = validateDate(input.startDate)
  const endDate = validateDate(input.endDate)
  if (startDate && endDate && endDate < startDate) {
    throw new Error('结束日期不能早于开始日期')
  }
  return { title, status: input.status, startDate, endDate }
}

export function listProjects() {
  return db.projects.filter(project => project.deletedAt === undefined).toArray()
}

export async function createProject(input: ProjectInput) {
  const now = Date.now()
  return db.projects.add({
    ...validate(input), id: nanoid(), archived: false, content: '',
    createdAt: now, updatedAt: now,
  })
}

function changeProject(id: ID, fields: Partial<ProjectInput & Pick<Project, 'archived' | 'deletedAt'>>) {
  return db.transaction('rw', db.projects, async () => {
    const current = await db.projects.get(id)
    if (!current || current.deletedAt !== undefined) throw new Error('项目不存在或已被删除')
    await db.projects.update(id, { ...fields, updatedAt: Date.now() })
  })
}

export async function updateProject(id: ID, input: ProjectInput) {
  await changeProject(id, validate(input))
}

export function setArchived(id: ID, archived: boolean) {
  return changeProject(id, { archived })
}

export function deleteProject(id: ID) {
  return changeProject(id, { deletedAt: Date.now() })
}
