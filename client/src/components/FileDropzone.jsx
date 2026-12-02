import { useRef, useState } from 'react';
import api, { errMsg } from '../services/api';
import { useConfig } from '../context/ConfigContext';
import toast from 'react-hot-toast';

// Drag & drop or click. Uploads in one request with a progress bar.
export default function FileDropzone({ onUploaded }) {
  const { settings } = useConfig();
  const input = useRef(); const [over, setOver] = useState(false); const [progress, setProgress] = useState(null);
  const exts = settings?.allowedExtensions || ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
  const maxMB = settings?.maxFileSizeMB || 50;

  async function send(fileList) {
    const files = [...fileList]; if (!files.length) return;
    const bad = files.find((f) => !exts.includes(f.name.split('.').pop().toLowerCase()) || f.size > maxMB * 1048576);
    if (bad) return toast.error(`${bad.name}: allowed types are ${exts.join(', ').toUpperCase()}, up to ${maxMB} MB each`);
    const fd = new FormData(); files.forEach((f) => fd.append('files', f));
    setProgress(0);
    try {
      const { data } = await api.post('/files', fd, { onUploadProgress: (e) => setProgress(Math.round((e.loaded * 100) / (e.total || 1))) });
      data.rejected?.forEach((r) => toast.error(`${r.name}: ${r.reason}`));
      if (data.files.length) toast.success(`${data.files.length} file${data.files.length > 1 ? 's' : ''} uploaded`);
      onUploaded?.(data.files);
    } catch (e) { toast.error(errMsg(e)); } finally { setProgress(null); if (input.current) input.current.value = ''; }
  }
  return (
    <div>
      <div role="button" tabIndex={0} aria-label="Upload files"
        onClick={() => input.current.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files); }}
        className={`crop cursor-pointer rounded-lg border-2 border-dashed bg-white px-6 py-14 text-center transition-colors ${over ? 'border-cyan bg-cyan-soft' : 'border-rule hover:border-key'}`}>
        <p className="font-display text-xl font-bold">Drop files here, or click to browse</p>
        <p className="mt-1 text-sm text-gray-600">{exts.map((e) => e.toUpperCase()).join(', ')} · up to {maxMB} MB each · up to 10 files at a time</p>
        <input ref={input} type="file" multiple hidden accept={exts.map((e) => `.${e}`).join(',')} onChange={(e) => send(e.target.files)} />
      </div>
      {progress !== null && (
        <div className="mt-3" aria-live="polite">
          <div className="h-2 overflow-hidden rounded bg-rule"><div className="h-full bg-cyan transition-all" style={{ width: `${progress}%` }} /></div>
          <p className="mt-1 text-xs text-gray-600">{progress < 100 ? `Uploading… ${progress}%` : 'Checking your files…'}</p>
        </div>
      )}
    </div>
  );
}
