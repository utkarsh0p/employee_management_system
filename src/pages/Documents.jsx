import { useState, useMemo } from 'react'
import {
  FileText, Upload, Download, Search, Eye,
  Trash2, Plus, FolderOpen, Shield, BookOpen,
  Megaphone, File, MoreVertical, X, CheckCircle, Clock,
} from 'lucide-react'

// ─── Mock data ────────────────────────────────────────────────────────────────

const COMPANY_DOCS = [
  { id: 1,  name: 'Employee Handbook 2026',          category: 'handbook',     size: '2.4 MB', uploaded: '2026-01-10', uploader: 'Anita Rao',    type: 'pdf' },
  { id: 2,  name: 'Leave Policy — FY 2025-26',       category: 'policy',       size: '512 KB', uploaded: '2026-01-15', uploader: 'Anita Rao',    type: 'pdf' },
  { id: 3,  name: 'Work From Home Policy',           category: 'policy',       size: '320 KB', uploaded: '2025-11-01', uploader: 'Anita Rao',    type: 'pdf' },
  { id: 4,  name: 'Code of Conduct',                 category: 'policy',       size: '890 KB', uploaded: '2025-10-20', uploader: 'HR Admin',     type: 'pdf' },
  { id: 5,  name: 'Offer Letter Template',           category: 'template',     size: '48 KB',  uploaded: '2025-09-01', uploader: 'HR Admin',     type: 'docx' },
  { id: 6,  name: 'Appraisal Form Template',         category: 'template',     size: '64 KB',  uploaded: '2026-02-01', uploader: 'Anita Rao',    type: 'docx' },
  { id: 7,  name: 'Increment Letter Template',       category: 'template',     size: '40 KB',  uploaded: '2026-02-01', uploader: 'HR Admin',     type: 'docx' },
  { id: 8,  name: 'Q1 2026 Company Update',          category: 'announcement', size: '1.1 MB', uploaded: '2026-03-01', uploader: 'HR Admin',     type: 'pdf' },
  { id: 9,  name: 'IT Asset Policy',                 category: 'policy',       size: '230 KB', uploaded: '2025-08-15', uploader: 'Anita Rao',    type: 'pdf' },
  { id: 10, name: 'Expense Reimbursement Policy',    category: 'policy',       size: '180 KB', uploaded: '2025-07-20', uploader: 'HR Admin',     type: 'pdf' },
]

const EMPLOYEE_DOC_TYPES = [
  { key: 'offer_letter',    label: 'Offer Letter',      required: true },
  { key: 'aadhaar',         label: 'Aadhaar Card',      required: true },
  { key: 'pan',             label: 'PAN Card',           required: true },
  { key: 'resume',          label: 'Resume / CV',        required: true },
  { key: 'bank_details',   label: 'Bank Passbook',      required: true },
  { key: 'edu_certificate', label: 'Education Certificate', required: false },
  { key: 'exp_letter',     label: 'Experience Letter',  required: false },
  { key: 'photo',          label: 'Passport Photo',     required: false },
]

const EMPLOYEES = [
  {
    id: 1, name: 'Priya Sharma', employee_id: 'CMS-1001', department: 'Engineering', avatar: 'PS',
    docs: { offer_letter: true, aadhaar: true, pan: true, resume: true, bank_details: true, edu_certificate: true, exp_letter: false, photo: true },
  },
  {
    id: 2, name: 'Rahul Mehta', employee_id: 'CMS-1002', department: 'Sales', avatar: 'RM',
    docs: { offer_letter: true, aadhaar: true, pan: false, resume: true, bank_details: false, edu_certificate: false, exp_letter: false, photo: false },
  },
  {
    id: 3, name: 'Anita Rao', employee_id: 'CMS-1003', department: 'HR', avatar: 'AR',
    docs: { offer_letter: true, aadhaar: true, pan: true, resume: true, bank_details: true, edu_certificate: true, exp_letter: true, photo: true },
  },
  {
    id: 4, name: 'Vikram Singh', employee_id: 'CMS-1004', department: 'Finance', avatar: 'VS',
    docs: { offer_letter: true, aadhaar: false, pan: true, resume: true, bank_details: true, edu_certificate: false, exp_letter: true, photo: false },
  },
  {
    id: 5, name: 'Karthik Iyer', employee_id: 'CMS-1006', department: 'Engineering', avatar: 'KI',
    docs: { offer_letter: true, aadhaar: true, pan: true, resume: true, bank_details: true, edu_certificate: true, exp_letter: true, photo: true },
  },
  {
    id: 6, name: 'Deepa Nair', employee_id: 'CMS-1007', department: 'Sales', avatar: 'DN',
    docs: { offer_letter: true, aadhaar: true, pan: true, resume: false, bank_details: true, edu_certificate: false, exp_letter: false, photo: false },
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CATEGORY_META = {
  policy:       { label: 'Policy',       icon: Shield,    bg: 'bg-blue-100',   color: 'text-blue-600',   border: 'border-blue-200' },
  handbook:     { label: 'Handbook',     icon: BookOpen,  bg: 'bg-purple-100', color: 'text-purple-600', border: 'border-purple-200' },
  template:     { label: 'Template',     icon: File,      bg: 'bg-amber-100',  color: 'text-amber-600',  border: 'border-amber-200' },
  announcement: { label: 'Announcement', icon: Megaphone, bg: 'bg-green-100',  color: 'text-green-600',  border: 'border-green-200' },
}

const FILE_TYPE_COLOR = {
  pdf:  'bg-red-100 text-red-600',
  docx: 'bg-blue-100 text-blue-600',
  xlsx: 'bg-green-100 text-green-700',
}

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function docCompleteness(docs) {
  const required = EMPLOYEE_DOC_TYPES.filter((t) => t.required)
  const uploaded = required.filter((t) => docs[t.key])
  return { total: required.length, uploaded: uploaded.length, pct: Math.round(uploaded.length / required.length * 100) }
}

// ─── Upload modal ─────────────────────────────────────────────────────────────

function UploadModal({ open, onClose, onUpload }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('policy')
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState(null)

  if (!open) return null

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    onUpload({ name: name.trim(), category, size: file ? `${(file.size / 1024).toFixed(0)} KB` : '—', type: 'pdf' })
    setName(''); setCategory('policy'); setFile(null); onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); setFile(e.dataTransfer.files[0]) }}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer
              ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
            onClick={() => document.getElementById('file-input').click()}
          >
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            {file ? (
              <p className="text-sm font-medium text-blue-600">{file.name}</p>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-700">Drop file here or click to browse</p>
                <p className="text-xs text-gray-400 mt-1">PDF, DOCX, XLSX up to 10MB</p>
              </>
            )}
            <input id="file-input" type="file" accept=".pdf,.docx,.xlsx" className="hidden"
              onChange={(e) => setFile(e.target.files[0])} />
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-600">Document Name <span className="text-red-400">*</span></label>
            <input type="text" required placeholder="e.g. Leave Policy 2026" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400" />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-600">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900">
              {Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">Upload</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Company Documents tab ────────────────────────────────────────────────────

function CompanyDocsTab() {
  const [docs, setDocs] = useState(COMPANY_DOCS)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [menuId, setMenuId] = useState(null)
  const [viewMode, setViewMode] = useState('list') // 'list' | 'grid'

  const filtered = useMemo(() => docs.filter((d) => {
    if (catFilter !== 'all' && d.category !== catFilter) return false
    if (search.trim() && !d.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [docs, catFilter, search])

  function handleUpload(data) {
    const newDoc = {
      ...data, id: Date.now(), uploaded: new Date().toISOString().slice(0, 10),
      uploader: 'Dev Admin',
    }
    setDocs((list) => [newDoc, ...list])
  }

  function handleDelete(id) {
    setDocs((list) => list.filter((d) => d.id !== id))
    setMenuId(null)
  }

  return (
    <>
      <div className="space-y-4">

        {/* Category stat pills */}
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border
              ${catFilter === 'all' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
            All <span className="ml-1 text-xs opacity-60">{docs.length}</span>
          </button>
          {Object.entries(CATEGORY_META).map(([k, v]) => {
            const count = docs.filter((d) => d.category === k).length
            const Icon = v.icon
            return (
              <button key={k} onClick={() => setCatFilter(k)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border
                  ${catFilter === k ? `${v.bg} ${v.color} ${v.border}` : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
                <Icon className="w-3.5 h-3.5" />
                {v.label} <span className="text-xs opacity-60">{count}</span>
              </button>
            )
          })}
        </div>

        {/* Search + upload */}
        <div className="flex gap-3 items-center flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search documents…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400" />
          </div>
          <span className="text-sm text-gray-400">{filtered.length} document{filtered.length !== 1 ? 's' : ''}</span>
          <button onClick={() => setUploadOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors ml-auto">
            <Plus className="w-4 h-4" /> Upload
          </button>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FolderOpen className="w-10 h-10 text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-500">No documents found</p>
              <p className="text-xs text-gray-400 mt-1">Try a different search or category</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((doc) => {
                const cat = CATEGORY_META[doc.category]
                const CatIcon = cat?.icon ?? FileText
                return (
                  <div key={doc.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors group">

                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl ${cat?.bg ?? 'bg-gray-100'} flex items-center justify-center shrink-0`}>
                      <CatIcon className={`w-5 h-5 ${cat?.color ?? 'text-gray-500'}`} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold uppercase ${FILE_TYPE_COLOR[doc.type] ?? 'bg-gray-100 text-gray-500'}`}>
                          {doc.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className={`text-xs ${cat?.color ?? 'text-gray-500'}`}>{cat?.label}</span>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs text-gray-400">{doc.size}</span>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs text-gray-400">{formatDate(doc.uploaded)} by {doc.uploader}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors" title="Download">
                        <Download className="w-4 h-4" />
                      </button>
                      <div className="relative">
                        <button onClick={() => setMenuId(menuId === doc.id ? null : doc.id)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {menuId === doc.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setMenuId(null)} />
                            <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl border border-gray-200 shadow-lg z-20 py-1 overflow-hidden">
                              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                                <Eye className="w-3.5 h-3.5 text-gray-400" /> View
                              </button>
                              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                                <Download className="w-3.5 h-3.5 text-gray-400" /> Download
                              </button>
                              <button onClick={() => handleDelete(doc.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2">
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUpload={handleUpload} />
    </>
  )
}

// ─── Employee Documents tab ───────────────────────────────────────────────────

function EmployeeDocsTab() {
  const [employees, setEmployees] = useState(EMPLOYEES)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const filtered = employees.filter((e) =>
    !search.trim() || e.name.toLowerCase().includes(search.toLowerCase()) || e.employee_id.toLowerCase().includes(search.toLowerCase())
  )

  function toggleDoc(empId, docKey) {
    setEmployees((list) => list.map((e) => {
      if (e.id !== empId) return e
      return { ...e, docs: { ...e.docs, [docKey]: !e.docs[docKey] } }
    }))
    if (selected?.id === empId) {
      setSelected((e) => ({ ...e, docs: { ...e.docs, [docKey]: !e.docs[docKey] } }))
    }
  }

  // Employees with missing required docs
  const incomplete = employees.filter((e) => {
    const req = EMPLOYEE_DOC_TYPES.filter((t) => t.required)
    return req.some((t) => !e.docs[t.key])
  })

  return (
    <div className="space-y-4">

      {/* Alert */}
      {incomplete.length > 0 && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <Clock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">{incomplete.length} employee{incomplete.length !== 1 ? 's have' : ' has'} incomplete required documents</p>
            <p className="text-xs text-amber-600 mt-0.5">{incomplete.map((e) => e.name).join(', ')}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Employee list */}
        <div className="lg:col-span-1 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search employee…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400" />
          </div>

          <div className="space-y-2">
            {filtered.map((emp) => {
              const { uploaded, total, pct } = docCompleteness(emp.docs)
              const isSelected = selected?.id === emp.id
              const complete = pct === 100
              return (
                <button key={emp.id} onClick={() => setSelected(emp)}
                  className={`w-full text-left p-4 rounded-xl border transition-all
                    ${isSelected ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <span className="text-blue-700 text-sm font-semibold">{emp.avatar}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                      <p className="text-xs text-gray-400">{emp.department}</p>
                    </div>
                    {complete
                      ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      : <span className="text-xs text-amber-600 font-medium shrink-0">{uploaded}/{total}</span>
                    }
                  </div>
                  <div className="mt-2.5 space-y-1">
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${complete ? 'bg-green-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-gray-400">{pct}% required docs uploaded</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Document checklist */}
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full flex flex-col items-center justify-center py-20 text-center">
              <FolderOpen className="w-12 h-12 text-gray-200 mb-4" />
              <p className="text-sm font-medium text-gray-500">Select an employee</p>
              <p className="text-xs text-gray-400 mt-1">to view and manage their documents</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <span className="text-blue-700 text-sm font-semibold">{selected.avatar}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{selected.name}</p>
                    <p className="text-xs text-gray-400">{selected.employee_id} · {selected.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">
                    {Object.values(selected.docs).filter(Boolean).length} / {EMPLOYEE_DOC_TYPES.length}
                  </p>
                  <p className="text-xs text-gray-400">documents uploaded</p>
                </div>
              </div>

              {/* Document list */}
              <div className="divide-y divide-gray-50">
                {EMPLOYEE_DOC_TYPES.map((docType) => {
                  const uploaded = selected.docs[docType.key]
                  return (
                    <div key={docType.key} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                          ${uploaded ? 'bg-green-100' : 'bg-gray-100'}`}>
                          {uploaded
                            ? <CheckCircle className="w-4 h-4 text-green-600" />
                            : <FileText className="w-4 h-4 text-gray-400" />
                          }
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${uploaded ? 'text-gray-900' : 'text-gray-500'}`}>
                              {docType.label}
                            </p>
                            {docType.required && (
                              <span className={`text-xs px-1.5 py-0.5 rounded font-medium
                                ${uploaded ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {uploaded ? 'Uploaded' : 'Not uploaded'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {uploaded ? (
                          <>
                            <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium transition-colors">
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
                              <Download className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleDoc(selected.id, docType.key)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button onClick={() => toggleDoc(selected.id, docType.key)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300
                              hover:border-blue-400 hover:bg-blue-50 text-gray-500 hover:text-blue-600 text-xs font-medium transition-colors">
                            <Upload className="w-3.5 h-3.5" /> Upload
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const TABS = ['company', 'employee']
const TAB_LABELS = { company: 'Company Documents', employee: 'Employee Documents' }

export default function Documents() {
  const [tab, setTab] = useState('company')

  const totalCompany  = COMPANY_DOCS.length
  const totalPolicies = COMPANY_DOCS.filter((d) => d.category === 'policy').length
  const incomplete    = EMPLOYEES.filter((e) => EMPLOYEE_DOC_TYPES.filter((t) => t.required).some((t) => !e.docs[t.key])).length

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Documents</h2>
          <p className="text-sm text-gray-500 mt-0.5">Company policies, HR docs, and employee document tracking</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Company Docs',      value: totalCompany,        icon: FileText,   bg: 'bg-blue-100',   ic: 'text-blue-600' },
          { label: 'Policies',          value: totalPolicies,       icon: Shield,     bg: 'bg-purple-100', ic: 'text-purple-600' },
          { label: 'Employees Tracked', value: EMPLOYEES.length,    icon: FolderOpen, bg: 'bg-green-100',  ic: 'text-green-600' },
          { label: 'Docs Incomplete',   value: incomplete,          icon: Clock,      bg: 'bg-amber-100',  ic: 'text-amber-600' },
        ].map(({ label, value, icon: Icon, bg, ic }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
            <div className={`${bg} rounded-xl p-3 shrink-0`}>
              <Icon className={`w-5 h-5 ${ic}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-2
              ${tab === t
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}>
            {t === 'company' ? <FileText className="w-4 h-4" /> : <FolderOpen className="w-4 h-4" />}
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === 'company'  && <CompanyDocsTab />}
      {tab === 'employee' && <EmployeeDocsTab />}
    </div>
  )
}
