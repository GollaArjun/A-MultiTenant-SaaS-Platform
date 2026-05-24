import { useState, useEffect, useRef } from 'react';
import { FolderOpen, Upload, Search, File, Trash2 } from 'lucide-react';
import { documentsAPI } from '../../api/endpoints';
import type { Document } from '../../types';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const r = await documentsAPI.list(); setDocuments(r.data.results || []); }
    catch { setDocuments([]); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      await documentsAPI.upload(fd);
      await load();
    } catch {}
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    try { await documentsAPI.delete(id); setDocuments(prev => prev.filter(d => d.id !== id)); } catch {}
  };

  const fmtSize = (b: number) => {
    if (!b) return '0 B';
    const k = 1024, s = ['B','KB','MB','GB'], i = Math.floor(Math.log(b) / Math.log(k));
    return `${(b / Math.pow(k, i)).toFixed(1)} ${s[i]}`;
  };

  const filtered = documents.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));
  const typeBadge = (t: string) => ({ lease: 'badge-info', id: 'badge-violet', insurance: 'badge-success', inspection: 'badge-warning' }[t] || 'badge-neutral');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Documents</h1><p className="text-dark-400 text-sm mt-1">{documents.length} files</p></div>
        <div>
          <input type="file" ref={fileRef} onChange={handleUpload} className="hidden" />
          <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary btn-md"><Upload className="w-4 h-4" />{uploading ? 'Uploading...' : 'Upload'}</button>
        </div>
      </div>

      <div className="relative max-w-sm"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" /><input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search documents..." /></div>

      {loading ? (
        <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderOpen className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-base font-semibold text-white mb-1">No documents</h3>
          <p className="text-dark-500 text-sm mb-4">Upload leases, IDs, and more</p>
          <button onClick={() => fileRef.current?.click()} className="btn-primary btn-md">Upload File</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/[0.06]"><th className="table-head">File</th><th className="table-head">Type</th><th className="table-head">Size</th><th className="table-head">Uploaded</th><th className="table-head w-16"></th></tr></thead>
            <tbody>{filtered.map(d => (
              <tr key={d.id} className="table-row">
                <td className="table-cell"><div className="flex items-center gap-2.5"><File className="w-4 h-4 text-primary-400" /><span className="font-medium text-white text-sm">{d.title}</span></div></td>
                <td className="table-cell"><span className={`badge ${typeBadge(d.doc_type)}`}>{d.doc_type}</span></td>
                <td className="table-cell text-dark-400 text-sm">{fmtSize(d.file_size)}</td>
                <td className="table-cell text-dark-400 text-sm">{new Date(d.created_at).toLocaleDateString()}</td>
                <td className="table-cell"><button onClick={() => handleDelete(d.id)} className="btn-icon !p-1.5 text-red-400 hover:bg-red-500/10"><Trash2 className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
