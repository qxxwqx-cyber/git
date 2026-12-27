import { Archive, ArchiveRestore, Ellipsis, FolderClosed, Pencil, Plus, SearchX, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Project } from '@/data/models'
import { setArchived } from '@/data/projects'
import { useUI } from '@/store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const statusStyle: Record<Project['status'], string> = {
  未开始: 'bg-slate-100 text-slate-600 before:bg-slate-400',
  进行中: 'bg-blue-50 text-blue-600 before:bg-blue-500',
  复盘: 'bg-amber-50 text-amber-700 before:bg-amber-500',
  完成: 'bg-emerald-50 text-emerald-700 before:bg-emerald-500',
}

const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

function ProjectRow({ project }: { project: Project }) {
  const openProject = useUI(state => state.openProject)
  const { id, title, status, startDate, endDate, updatedAt, archived } = project

  async function toggleArchive() {
    try {
      await setArchived(id, !archived)
      toast.success(archived ? '已移回项目列表' : '项目已归档')
    } catch {
      toast.error('无法更新归档状态，请重试')
    }
  }

  return (
    <tr className="group border-b last:border-0 hover:bg-[#f8faff]">
      <td>
        <button className="flex w-full items-center gap-3 rounded text-left font-medium text-foreground hover:text-primary"
          title={title} onClick={() => openProject('edit', id)}>
          <FolderClosed className="size-[18px] shrink-0 fill-blue-100 text-blue-500" />
          <span className="truncate">{title}</span>
        </button>
      </td>
      <td>
        <Badge className={`gap-1.5 rounded-full px-2.5 py-1 before:size-1.5 before:rounded-full ${statusStyle[status]}`}>
          {status}
        </Badge>
      </td>
      <td>{startDate || '—'}</td>
      <td>{endDate || '—'}</td>
      <td>{dateFormat.format(updatedAt).replaceAll('/', '-')}</td>
      <td className="text-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`${title} 的操作`}><Ellipsis className="size-5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onSelect={() => openProject('edit', id)}><Pencil />编辑项目</DropdownMenuItem>
            <DropdownMenuItem onSelect={toggleArchive}>
              {archived ? <ArchiveRestore /> : <Archive />}{archived ? '取消归档' : '归档项目'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => openProject('delete', id)}>
              <Trash2 />删除项目
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  )
}

interface TableProps {
  projects: Project[]
  filtered: boolean
  reset: () => void
}

function EmptyState({ filtered, reset }: Omit<TableProps, 'projects'>) {
  const { menu, openCreate } = useUI()
  const archived = menu === 'archived'
  return (
    <div className="empty-state flex flex-col items-center justify-center text-center">
      {filtered ? <SearchX className="mb-5 size-12 text-slate-300" /> :
        <img src="/folder.svg" width="200" height="150" alt="" className="mb-3" />}
      <h2 className="text-lg font-semibold text-foreground">
        {filtered ? '没有匹配的项目' : archived ? '暂无归档项目' : '还没有项目'}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {filtered ? '试试其他关键词或项目状态' : archived ? '归档后的项目会显示在这里' : '创建你的第一个项目，开始管理工作进度'}
      </p>
      {filtered ? <Button variant="outline" className="mt-6" onClick={reset}>清除筛选</Button> :
        !archived && <Button variant="outline" className="mt-6 border-[#c8d7ff] px-4 text-primary hover:text-primary" onClick={openCreate}>
          <Plus />新建项目
        </Button>}
    </div>
  )
}

export function ProjectTable({ projects, filtered, reset }: TableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-white shadow-[0_2px_5px_#27395a04]">
      <table className="project-table w-full min-w-[728px] table-fixed text-left text-sm text-[#556175]">
        <thead className="border-b bg-[#f8f9fc] text-[13px] text-[#647086]">
          <tr>
            <th>项目名称</th>
            <th className="w-[14%]">状态</th>
            <th className="w-[15%]">开始日期</th>
            <th className="w-[15%]">结束日期</th>
            <th className="w-[max(21%,160px)]">最近更新</th>
            <th className="w-[8%] text-center">操作</th>
          </tr>
        </thead>
        <tbody>
          {projects.map(project => <ProjectRow key={project.id} project={project} />)}
        </tbody>
      </table>
      {!projects.length && <EmptyState filtered={filtered} reset={reset} />}
    </div>
  )
}
