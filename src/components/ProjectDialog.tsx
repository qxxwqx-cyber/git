import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Project } from '@/data/models'
import { createProject, deleteProject, statuses, updateProject } from '@/data/projects'
import { useUI } from '@/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function ProjectDialog({ project }: { project?: Project }) {
  const { dialog, closeDialog } = useUI()
  const [title, setTitle] = useState(project?.title ?? '')
  const [status, setStatus] = useState<Project['status']>(project?.status ?? '未开始')
  const [start, setStart] = useState(project?.startDate ?? '')
  const [end, setEnd] = useState(project?.endDate ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const deleting = dialog === 'delete'
  const missing = dialog !== 'create' && !project
  const heading = deleting ? '删除项目' : dialog === 'edit' ? '编辑项目' : '新建项目'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || missing) return
    setBusy(true)
    setError('')
    try {
      const input = { title, status, startDate: start, endDate: end }
      if (dialog === 'create') {
        await createProject(input)
        toast.success('项目已创建')
      } else if (project && deleting) {
        await deleteProject(project.id)
        toast.success('项目已删除')
      } else if (project) {
        await updateProject(project.id, input)
        toast.success('修改已保存')
      }
      closeDialog()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '操作失败，请重试')
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) closeDialog() }}>
      <DialogContent className="gap-6 rounded-2xl sm:max-w-[460px]" showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {deleting && <Trash2 className="size-5 text-destructive" />}
            {heading}
          </DialogTitle>
          <DialogDescription className={missing || deleting ? 'mt-2 break-all leading-6' : 'sr-only'}>
            {missing ? '该项目已被删除，请关闭窗口。' : deleting
              ? `确定删除「${project?.title}」吗？删除后将无法在工作台中找回。`
              : '填写项目名称并选择状态，开始日期和结束日期可留空。'}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={submit}>
          {!deleting && !missing && (
            <fieldset disabled={busy} className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-5 text-sm">
              <label className="col-span-2 grid gap-2">
                <span>项目名称 <span className="text-destructive">*</span></span>
                <Input autoFocus required placeholder="输入项目名称" value={title}
                  onChange={e => setTitle(e.target.value)} />
              </label>
              <div className="col-span-2 grid gap-2">
                <label htmlFor="project-status">项目状态</label>
                <Select value={status} onValueChange={value => setStatus(value as Project['status'])}>
                  <SelectTrigger id="project-status" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent position="popper">
                    {statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <label className="grid min-w-0 gap-2">
                开始日期
                <Input type="date" value={start} onChange={e => setStart(e.target.value)} />
              </label>
              <label className="grid min-w-0 gap-2">
                结束日期
                <Input type="date" value={end} onChange={e => setEnd(e.target.value)} />
              </label>
            </fieldset>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={closeDialog} disabled={busy} autoFocus={deleting}>
              {missing ? '关闭' : '取消'}
            </Button>
            {!missing && (
              <Button type="submit" variant={deleting ? 'destructive' : 'default'} disabled={busy}>
                {busy ? '处理中…' : deleting ? '确认删除' : project ? '保存修改' : '创建项目'}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
