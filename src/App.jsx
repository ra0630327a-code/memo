import React, { useState, useEffect } from 'react';
import { Plus, ChevronDown, Calendar, Trash2, Link as LinkIcon, Paperclip, X, RotateCcw, Archive, ListChecks } from 'lucide-react';

const DEFAULT_TASKS = [
  { id: 1, name: 'サーティワン', due: '', done: false, links: [], files: [] },
  { id: 2, name: 'ジムクーポン', due: '', done: false, links: [], files: [] },
  { id: 3, name: '父の日', due: '', done: false, links: [], files: [] },
  { id: 4, name: '拒薬患者の対応', due: '2026-06-27', done: false, links: [], files: [] },
];

export default function App() {
  const [page, setPage] = useState('tasks'); // 'tasks' | 'links'
  const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [trash, setTrash] = useState([]);
  const [savedLinks, setSavedLinks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [newDue, setNewDue] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [linkInputs, setLinkInputs] = useState({});
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');

  // Load saved data on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('todo-data');
      if (raw) {
        const data = JSON.parse(raw);
        if (data.tasks) setTasks(data.tasks);
        if (data.trash) setTrash(data.trash);
        if (data.savedLinks) setSavedLinks(data.savedLinks);
      }
    } catch (e) {
      // no saved data yet, use defaults
    }
    setLoaded(true);
  }, []);

  // Persist whenever tasks, trash, or savedLinks change (after initial load)
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem('todo-data', JSON.stringify({ tasks, trash, savedLinks }));
    } catch (e) {
      console.error('Storage save failed:', e);
    }
  }, [tasks, trash, savedLinks, loaded]);

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), name: newTask.trim(), due: newDue, done: false, links: [], files: [] }]);
    setNewTask('');
    setNewDue('');
  };

  const addLink = (id) => {
    const url = (linkInputs[id] || '').trim();
    if (!url) return;
    setTasks(tasks.map(t => t.id === id ? { ...t, links: [...(t.links || []), url] } : t));
    setLinkInputs({ ...linkInputs, [id]: '' });
  };

  const removeLink = (id, idx) =>
    setTasks(tasks.map(t => t.id === id ? { ...t, links: t.links.filter((_, i) => i !== idx) } : t));

  const addFiles = (id, fileList) => {
    const names = Array.from(fileList).map(f => f.name);
    setTasks(tasks.map(t => t.id === id ? { ...t, files: [...(t.files || []), ...names] } : t));
  };

  const removeFile = (id, idx) =>
    setTasks(tasks.map(t => t.id === id ? { ...t, files: t.files.filter((_, i) => i !== idx) } : t));

  const toggleDone = (id) =>
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const removeTask = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    setTasks(tasks.filter(t => t.id !== id));
    setTrash([{ ...task, deletedAt: Date.now() }, ...trash]);
    if (expandedId === id) setExpandedId(null);
  };

  const restoreTask = (id) => {
    const task = trash.find(t => t.id === id);
    if (!task) return;
    const { deletedAt, ...rest } = task;
    setTrash(trash.filter(t => t.id !== id));
    setTasks([...tasks, rest]);
  };

  const deleteForever = (id) =>
    setTrash(trash.filter(t => t.id !== id));

  const addSavedLink = () => {
    const url = newLinkUrl.trim();
    if (!url) return;
    setSavedLinks([{ id: Date.now(), url, label: newLinkLabel.trim() }, ...savedLinks]);
    setNewLinkUrl('');
    setNewLinkLabel('');
  };

  const removeSavedLink = (id) =>
    setSavedLinks(savedLinks.filter(l => l.id !== id));

  const formatDue = (due) => {
    if (!due) return null;
    const d = new Date(due);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="px-5 pt-6 pb-4 border-b border-neutral-800">
          <div className="text-xs text-neutral-500 mb-1">プライベート</div>
          <h1 className="text-2xl font-bold tracking-tight">memo</h1>
        </div>

        {/* Page tabs */}
        <div className="flex border-b border-neutral-800">
          <button
            onClick={() => setPage('tasks')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              page === 'tasks' ? 'text-neutral-100 border-b-2 border-blue-500' : 'text-neutral-500'
            }`}
          >
            <ListChecks size={16} /> タスク
          </button>
          <button
            onClick={() => setPage('links')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              page === 'links' ? 'text-neutral-100 border-b-2 border-blue-500' : 'text-neutral-500'
            }`}
          >
            <LinkIcon size={16} /> リンク集
          </button>
        </div>

        {page === 'tasks' && (
        <>

        {/* Filter bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-medium">
            <span>★</span>
            <span>すべてのタスク</span>
            <ChevronDown size={14} className="text-neutral-500" />
          </div>
          <button
            onClick={() => setShowTrash(!showTrash)}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
              showTrash ? 'text-neutral-100' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Archive size={14} />
            {trash.length > 0 && <span>{trash.length}</span>}
          </button>
        </div>

        {showTrash && (
          <div className="border-b border-neutral-800">
            <div className="px-5 py-2 text-xs text-neutral-500">ゴミ箱({trash.length})</div>
            {trash.length === 0 ? (
              <div className="px-5 py-6 text-center text-xs text-neutral-600">削除したタスクはありません</div>
            ) : (
              trash.map(task => (
                <div key={task.id} className="flex items-center px-5 py-3 border-t border-neutral-800/60">
                  <span className="flex-1 text-sm text-neutral-400 truncate">{task.name}</span>
                  <button
                    onClick={() => restoreTask(task.id)}
                    className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 px-2"
                  >
                    <RotateCcw size={12} /> 復元
                  </button>
                  <button
                    onClick={() => deleteForever(task.id)}
                    className="text-neutral-500 hover:text-red-400 px-2"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Column header */}
        <div className="flex items-center px-5 py-2 text-xs text-neutral-500 border-b border-neutral-800/60">
          <span className="flex-1">タスク名</span>
          <span className="flex items-center gap-1 w-28 justify-end">
            <Calendar size={12} /> 期日
          </span>
        </div>

        {/* Task list */}
        <div>
          {tasks.map(task => {
            const isOpen = expandedId === task.id;
            const attachCount = (task.links?.length || 0) + (task.files?.length || 0);
            return (
              <div key={task.id} className="border-b border-neutral-800/60">
                <div className="group flex items-center px-5 py-4 hover:bg-neutral-900/60 transition-colors">
                  <button
                    onClick={() => toggleDone(task.id)}
                    className={`flex-1 text-left text-[15px] truncate ${
                      task.done ? 'line-through text-neutral-500' : 'text-neutral-100'
                    }`}
                  >
                    {task.name}
                  </button>

                  <div className="flex items-center gap-2 w-32 justify-end">
                    {task.due ? (
                      <span className="text-sky-400 text-xs font-medium whitespace-nowrap">
                        {formatDue(task.due)}
                      </span>
                    ) : (
                      <span className="text-neutral-600 text-xs">-</span>
                    )}
                    <button
                      onClick={() => setExpandedId(isOpen ? null : task.id)}
                      className={`text-xs px-2 py-1 rounded border transition-colors ${
                        attachCount > 0
                          ? 'border-neutral-700 text-neutral-300'
                          : 'border-neutral-800 text-neutral-500'
                      } hover:border-neutral-600`}
                    >
                      {attachCount > 0 ? `開く (${attachCount})` : '開く'}
                    </button>
                    <button
                      onClick={() => removeTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-red-400 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-5 pb-4 pl-8 space-y-3 bg-neutral-900/40">
                    {/* Links */}
                    {task.links?.length > 0 && (
                      <div className="space-y-1">
                        {task.links.map((url, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <LinkIcon size={12} className="text-sky-400 shrink-0" />
                            <a href={url} target="_blank" rel="noopener noreferrer"
                               className="text-sky-400 underline truncate flex-1">
                              {url}
                            </a>
                            <button onClick={() => removeLink(task.id, idx)} className="text-neutral-500 hover:text-red-400">
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Files */}
                    {task.files?.length > 0 && (
                      <div className="space-y-1">
                        {task.files.map((name, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <Paperclip size={12} className="text-neutral-400 shrink-0" />
                            <span className="text-neutral-300 truncate flex-1">{name}</span>
                            <button onClick={() => removeFile(task.id, idx)} className="text-neutral-500 hover:text-red-400">
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add link */}
                    <div className="flex items-center gap-2">
                      <LinkIcon size={12} className="text-neutral-500 shrink-0" />
                      <input
                        value={linkInputs[task.id] || ''}
                        onChange={e => setLinkInputs({ ...linkInputs, [task.id]: e.target.value })}
                        onKeyDown={e => e.key === 'Enter' && addLink(task.id)}
                        placeholder="URLを貼り付け"
                        className="flex-1 bg-neutral-900 text-xs text-neutral-100 placeholder-neutral-600 rounded px-2 py-1.5 border border-neutral-800 focus:outline-none focus:border-neutral-600"
                      />
                      <button
                        onClick={() => addLink(task.id)}
                        className="text-xs text-blue-400 hover:text-blue-300 px-2"
                      >
                        追加
                      </button>
                    </div>

                    {/* Add file */}
                    <label className="flex items-center gap-2 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer">
                      <Paperclip size={12} className="shrink-0" />
                      <span>ファイルを添付</span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={e => e.target.files.length && addFiles(task.id, e.target.files)}
                      />
                    </label>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add new task */}
        <div className="px-5 py-4 space-y-2">
          <div className="flex items-center gap-2">
            <Plus size={16} className="text-neutral-500" />
            <input
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder="新規タスク"
              className="flex-1 bg-transparent text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 pl-6">
            <input
              type="date"
              value={newDue}
              onChange={e => setNewDue(e.target.value)}
              className="bg-neutral-900 text-xs text-neutral-300 rounded px-2 py-1 border border-neutral-800 focus:outline-none focus:border-neutral-600"
            />
            <button
              onClick={addTask}
              className="ml-auto bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded transition-colors"
            >
              追加
            </button>
          </div>
        </div>
        </>
        )}

        {page === 'links' && (
          <div>
            {/* Add new link */}
            <div className="px-5 py-4 space-y-2 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <LinkIcon size={14} className="text-neutral-500 shrink-0" />
                <input
                  value={newLinkUrl}
                  onChange={e => setNewLinkUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSavedLink()}
                  placeholder="URLを貼り付け"
                  className="flex-1 bg-neutral-900 text-sm text-neutral-100 placeholder-neutral-600 rounded px-2 py-1.5 border border-neutral-800 focus:outline-none focus:border-neutral-600"
                />
              </div>
              <div className="flex items-center gap-2 pl-6">
                <input
                  value={newLinkLabel}
                  onChange={e => setNewLinkLabel(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSavedLink()}
                  placeholder="タイトル(省略可)"
                  className="flex-1 bg-neutral-900 text-xs text-neutral-300 placeholder-neutral-600 rounded px-2 py-1 border border-neutral-800 focus:outline-none focus:border-neutral-600"
                />
                <button
                  onClick={addSavedLink}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded transition-colors"
                >
                  追加
                </button>
              </div>
            </div>

            {/* Link list */}
            {savedLinks.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-neutral-600">
                まだリンクが追加されていません
              </div>
            ) : (
              savedLinks.map(link => (
                <div key={link.id} className="group flex items-center px-5 py-4 border-b border-neutral-800/60 hover:bg-neutral-900/60 transition-colors">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0"
                  >
                    {link.label && (
                      <div className="text-[15px] text-neutral-100 truncate">{link.label}</div>
                    )}
                    <div className="text-xs text-sky-400 underline truncate">{link.url}</div>
                  </a>
                  <button
                    onClick={() => removeSavedLink(link.id)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-red-400 transition-opacity ml-3 shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
