import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Archive, ArrowDownWideNarrow, CircleDashed, Database, FolderKanban, LoaderCircle,
  PanelLeft, Plus, Search, X,
} from 'lucide-react'
import { listProjects, statuses } from '@/data/projects'
import type { Project } from '@/data/models'
import { useUI, type Menu } from '@/store'
import { ProjectDialog } from '@/components/ProjectDialog'
import { ProjectTable } from '@/components/ProjectTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const menus = {
  projects: { title: '项目列表', icon: FolderKanban },
  archived: { title: '已归档', icon: Archive },
}

function Sidebar() {
  const { menu, navigate } = useUI()
  const [collapsed, setCollapsed] = useState(false)
  return (
    <aside className={cn('sticky top-0 flex h-dvh shrink-0 flex-col border-r bg-[#f7f9fd]', collapsed ? 'w-[72px]' : 'w-[204px] xl:w-[230px]')}>
      <div className={cn('flex items-center gap-2.5 pt-8', collapsed ? 'flex-col' : 'px-5 xl:px-6')}>
        <img src="/mark.svg" className="size-8" alt="" />
        {!collapsed && <span className="text-[21px] font-bold tracking-[-0.9px]">FlowDesk</span>}
        <Button variant="ghost" size="icon-sm" className={cn('text-[#838fa3]', !collapsed && 'ml-auto -mr-2')}
          aria-label={collapsed ? '展开侧栏' : '收起侧栏'} onClick={() => setCollapsed(!collapsed)}>
          <PanelLeft className="size-[17px]" />
        </Button>
      </div>
      <nav className="mt-11 space-y-1.5 px-3.5" aria-label="工作空间">
        {!collapsed && <div className="mb-3 px-3 text-xs font-medium tracking-wide text-[#8893a6]">工作空间</div>}
        {(Object.keys(menus) as Menu[]).map(key => {
          const { title, icon: Icon } = menus[key]
          return (
            <button key={key} aria-label={title} title={collapsed ? title : undefined}
              aria-current={menu === key ? 'page' : undefined}
              onClick={() => navigate(key)}
              className={cn('flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                menu === key ? 'bg-[#e6eeff] font-semibold text-primary' : 'text-[#536076] hover:bg-slate-100')}>
              <Icon className="size-[19px]" />{!collapsed && title}
            </button>
          )
        })}
      </nav>
      <div className="mt-auto overflow-hidden">
        {!collapsed && <img alt="" src="/landscape.svg" className="w-full" />}
        <div className={cn('flex items-center gap-3 border-t py-5', collapsed ? 'justify-center' : 'px-6')} title="数据仅保存在当前浏览器">
          <span className="relative text-slate-500">
            <Database className="size-[19px]" />
            <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-[#f7f9fd] bg-emerald-500" />
          </span>
          {!collapsed && <div className="space-y-1">
            <p className="text-[13px] font-medium text-[#49566a]">本地存储</p>
            <p className="text-xs text-muted-foreground">仅保存在当前浏览器</p>
          </div>}
        </div>
      </div>
    </aside>
  )
}

const sortOptions = {
  updated: '最近更新',
  created: '最近创建',
  title: '名称升序',
}

function ProjectList({ projects }: { projects: Project[] }) {
  const { menu, openCreate } = useUI()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState<keyof typeof sortOptions>('updated')
  const inputRef = useRef<HTMLInputElement>(null)
  const keyword = query.trim().toLowerCase()
  const filtered = Boolean(keyword) || filter !== 'all'
  const visible = projects.filter(p =>
    (filter === 'all' || p.status === filter) && p.title.toLowerCase().includes(keyword)
  ).sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title, 'zh-CN', { numeric: true })
    if (sort === 'created') return b.createdAt - a.createdAt
    return b.updatedAt - a.updatedAt
  })

  useEffect(() => {
    document.title = menus[menu].title + ' · FlowDesk'
    function handleSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
          event.target instanceof HTMLInputElement || useUI.getState().dialog ||
          document.querySelector('[role="listbox"], [role="menu"]')) return
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', handleSearch)
    return () => window.removeEventListener('keydown', handleSearch)
  }, [menu])

  return (
    <>
      <header className="flex min-h-10 items-center gap-3">
        <h1 className="text-[28px] font-semibold tracking-tight">{menus[menu].title}</h1>
        <span className="rounded-lg bg-[#eff2f7] px-2.5 py-0.5 text-sm font-medium text-[#677389]" aria-live="polite">
          {visible.length}
        </span>
        {menu === 'projects' && <Button onClick={openCreate} className="ml-auto h-10 gap-2 rounded-lg shadow-[0_2px_4px_#316bff26] has-[>svg]:px-4">
          <Plus className="size-[18px]" />新建项目
        </Button>}
      </header>
      <div className="mt-8 mb-5 flex items-center gap-3">
        <div className="relative w-[30%] min-w-52 max-w-[340px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-[17px] -translate-y-1/2 text-[#8491a7]" />
          <Input value={query} ref={inputRef} placeholder="搜索项目名称" aria-label="搜索项目名称"
            onChange={event => setQuery(event.target.value)}
            className="h-[38px] rounded-lg pr-10 pl-9.5 shadow-none placeholder:text-[#929daf]" />
          {query ? <Button variant="ghost" size="icon-xs" aria-label="清空搜索" onClick={() => setQuery('')}
            className="absolute top-1/2 right-2 -translate-y-1/2"><X /></Button> :
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border bg-[#fafbfd] px-1.5 font-sans text-xs leading-[18px] text-[#8894a6]">/</kbd>}
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="筛选状态" className="toolbar-select">
            <CircleDashed /><SelectValue />
          </SelectTrigger>
          <SelectContent align="start" position="popper">
            <SelectItem value="all">全部状态</SelectItem>
            {statuses.map(value => <SelectItem value={value} key={value}>{value}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={value => setSort(value as keyof typeof sortOptions)}>
          <SelectTrigger aria-label="项目排序" className="toolbar-select ml-auto">
            <ArrowDownWideNarrow /><SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            {Object.entries(sortOptions).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <ProjectTable projects={visible} filtered={filtered} reset={() => { setQuery(''); setFilter('all') }} />
    </>
  )
}

async function readProjects() {
  try {
    return { projects: await listProjects() }
  } catch {
    return { error: '无法读取本地项目，请检查浏览器是否允许网站存储。' }
  }
}

export default function App() {
  const result = useLiveQuery(readProjects, [])
  const { menu, dialog, selectedProjectId } = useUI()
  return (
    <div className="flex min-h-dvh min-w-[880px]">
      <Sidebar />
      <main className="mx-auto min-w-0 max-w-[1560px] flex-1 px-[clamp(28px,3.6vw,64px)] py-11">
        {!result ? <LoaderCircle className="mx-auto animate-spin text-primary" aria-label="正在读取项目" /> :
          result.projects ? <>
            <ProjectList key={menu} projects={result.projects.filter(p => p.archived === (menu === 'archived'))} />
            {dialog && <ProjectDialog key={selectedProjectId} project={result.projects.find(p => p.id === selectedProjectId)} />}
          </> : <div role="alert" className="space-y-4">
            <p>{result.error}</p>
            <Button onClick={() => window.location.reload()}>重新加载</Button>
          </div>}
      </main>
    </div>
  )
}
