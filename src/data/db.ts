import Dexie, { type Table } from 'dexie'
import type { ID, Project, Stage, Task } from './models.ts'

class WorkflowDB extends Dexie {
  declare projects: Table<Project, ID>
  declare stages: Table<Stage, ID>
  declare tasks: Table<Task, ID>

  constructor() {
    super('workflow-app')
    // IndexedDB 不支持布尔键。可选字段为 undefined 或 null 时也不会出现在索引里。
    this.version(1).stores({
      projects: 'id, status, createdAt, updatedAt, deletedAt',
      stages: 'id, projectId, parentId, [projectId+sortOrder], deletedAt',
      tasks: 'id, stageId, date, [stageId+sortOrder], [date+sortOrder], deletedAt',
    })
  }
}

export const db = new WorkflowDB()
