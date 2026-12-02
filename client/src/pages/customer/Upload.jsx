import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import FileDropzone from '../../components/FileDropzone';
import Loader from '../../components/Loader';
import Empty from '../../components/Empty';
import { ConfirmDialog } from '../../components/Modal';
import { fileSize, date } from '../../utils/format';

export default function Upload() {
  const [files, setFiles] = useState(null); const [removing, setRemoving] = useState(null);
  const load = useCallback(() => api.get('/files').then((r) => setFiles(r.data.files)), []);
  useEffect(() => { load(); }, [load]);

  async function savePages(f, value) {
    try { await api.patch(`/files/${f._id}/pages`, { pageCount: value }); toast.success('Page count saved'); load(); } catch (e) { toast.error(errMsg(e)); }
  }
  async function remove(f) { try { await api.delete(`/files/${f._id}`); toast.success('File removed'); load(); } catch (e) { toast.error(errMsg(e)); } }

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Upload documents</h1>
      <p className="mb-5 mt-1 text-gray-700">Add your files, then choose print options for each one.</p>
      <FileDropzone onUploaded={load} />
      <h2 className="mb-3 mt-10 text-xl font-bold">Your files</h2>
      {!files ? <Loader /> : files.length === 0 ? <Empty title="No files yet" text="Files you upload appear here. They are private and only visible to you and our print staff." /> : (
        <ul className="space-y-3">
          {files.map((f) => (
            <li key={f._id} className="card flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{f.originalName}</p><p className="text-xs text-gray-600">{fileSize(f.size)} · uploaded {date(f.createdAt)} · {f.status === 'attached' ? 'used in an order' : 'not ordered yet'}</p></div>
              {f.pageCount ? <span className="text-sm">{f.pageCount} page{f.pageCount > 1 ? 's' : ''}</span> : (
                <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); savePages(f, e.target.pages.value); }}>
                  <label className="text-xs text-gray-700" htmlFor={`p-${f._id}`}>Pages in this file</label>
                  <input id={`p-${f._id}`} name="pages" type="number" min="1" required className="input w-20 py-1.5" /><button className="btn-outline btn-sm">Save</button>
                </form>)}
              <div className="flex gap-2">
                <Link to={`/configure/${f._id}`} className={`btn-primary btn-sm ${f.pageCount ? '' : 'pointer-events-none opacity-50'}`} aria-disabled={!f.pageCount}>Choose print options</Link>
                {f.status !== 'attached' && <button className="btn-outline btn-sm" onClick={() => setRemoving(f)}>Remove</button>}
              </div>
            </li>))}
        </ul>)}
      <ConfirmDialog open={!!removing} title="Remove this file?" text={`${removing?.originalName} will be deleted from our servers.`} confirmLabel="Remove file" danger onConfirm={() => remove(removing)} onClose={() => setRemoving(null)} />
    </div>
  );
}
