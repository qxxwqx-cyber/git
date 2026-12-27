export type ID = string

export interface Project {
  id: ID
  title: string
  status: '未开始' | '进行中' | '复盘' | '完成'
  archived: boolean
  startDate?: string
  endDate?: string
  content: string
  createdAt: number
  updatedAt: number
  deletedAt?: number
}

export interface Stage {
  id: ID
  projectId: ID
  parentId: ID | null
  sortOrder: number
  title: string
  status: '未开始' | '进行中' | '完成'
  startDate?: string
  endDate?: string
  content: string
  collapsed: boolean
  createdAt: number
  updatedAt: number
  deletedAt?: number
}

export interface Task {
  id: ID
  stageId: ID | null
  title: string
  done: boolean
  doneAt?: number
  date?: string
  slot?: '上午' | '中午' | '下午' | '晚上'
  sortOrder: number
  note?: string
  createdAt: number
  updatedAt: number
  deletedAt?: number
}
