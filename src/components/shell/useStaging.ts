import { useState, type DragEvent } from 'react';
import type { AttachCard } from '../../store/useAgent';

export const SUPPORTED = ['.txt', '.md', '.pdf', '.docx', '.doc', '.csv', '.json', '.xml', '.html'];
export type Target = { filePaths?: string[]; folderPath?: string; text?: string; demo?: boolean };
export interface Staged { cards: AttachCard[]; target: Target }
const extOf = (file: string) => (file.includes('.') ? file.slice(file.lastIndexOf('.') + 1).toUpperCase() : 'FILE');
const nameOf = (file: string) => file.split(/[/\\]/).filter(Boolean).pop() || file;

/** Chọn/kéo thả tệp hoặc thư mục vào hàng chờ (hiện thành thẻ phía trên ô nhập) trước khi gửi. Dùng chung cho trang đầu và khung chat. */
export function useStaging(vi: boolean, busy: boolean) {
  const [staged, setStaged] = useState<Staged | null>(null);
  const [notice, setNotice] = useState('');
  const api = window.owaspWorkbench;

  const stageFiles = (paths: string[]) => setStaged(paths.length ? { cards: paths.map(path => ({ key: path, name: nameOf(path), badge: extOf(path) })), target: { filePaths: paths } } : null);
  const pick = async (kind: 'files' | 'folder') => {
    if (busy || !api) return;
    if (kind === 'files') {
      const picked = await api.pickFiles();
      if (picked?.ok && picked.filePaths.length) stageFiles(picked.filePaths);
    } else {
      const picked = await api.pickFolder();
      if (picked?.ok && picked.folderPath) setStaged({ cards: [{ key: picked.folderPath, name: nameOf(picked.folderPath), badge: vi ? 'THƯ MỤC' : 'FOLDER', sub: typeof picked.folderFileCount === 'number' ? `${picked.folderFileCount} ${vi ? 'tệp' : 'files'}` : undefined }], target: { folderPath: picked.folderPath } });
    }
    setNotice('');
  };
  const unstage = (key: string) => setStaged(current => {
    if (!current?.target.filePaths || current.target.filePaths.length < 2) return null;
    const rest = current.target.filePaths.filter(path => path !== key);
    return { cards: current.cards.filter(card => card.key !== key), target: { filePaths: rest } };
  });
  const drop = (event: DragEvent) => {
    event.preventDefault();
    if (busy) return;
    const paths = Array.from(event.dataTransfer.files).map(file => (SUPPORTED.includes(file.name.slice(file.name.lastIndexOf('.')).toLowerCase()) ? api?.getPathForFile?.(file) : undefined));
    if (!paths.length || paths.some(path => !path)) { setNotice(vi ? 'Chỉ nhận tệp .txt, .md, .pdf, .docx, .doc, .csv, .json, .xml, .html.' : 'Only .txt, .md, .pdf, .docx, .doc, .csv, .json, .xml and .html files are supported.'); return; }
    stageFiles([...new Set(paths as string[])]);
    setNotice('');
  };
  return { staged, setStaged, notice, setNotice, pick, unstage, drop };
}
