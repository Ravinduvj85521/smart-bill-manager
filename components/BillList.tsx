
import React, { useState, useMemo } from 'react';
import { Bill, BillStatus, Folder, BillCategory } from '../types';
import { 
  Trash2, Edit2, Plus, Search, Folder as FolderIcon, FolderPlus, 
  X, Check, ChevronRight, ChevronDown, Filter, 
  Zap, Droplets, Globe, Trash, MoreHorizontal, AlertCircle, CheckCircle2, Clock, GripVertical,
  PlusSquare, LayoutGrid
} from 'lucide-react';

interface BillListProps {
  bills: Bill[];
  folders: Folder[];
  currency: string;
  onAdd: () => void;
  onEdit: (bill: Bill) => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: BillStatus) => void;
  onAddFolder: (name: string, parentId?: string | null) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onMoveToFolder: (billId: string, folderId: string | null) => void;
  onMoveFolder?: (folderId: string, parentId: string | null) => void;
}

const BillList: React.FC<BillListProps> = ({ 
  bills, 
  folders, 
  currency,
  onAdd, 
  onEdit,
  onDelete, 
  onUpdateStatus, 
  onAddFolder, 
  onRenameFolder, 
  onDeleteFolder,
  onMoveToFolder,
  onMoveFolder
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedFolderId, setSelectedFolderId] = useState<string | 'all' | 'none'>('all');
  const [isFolderMenuOpen, setIsFolderMenuOpen] = useState(false);
  
  const [newFolderName, setNewFolderName] = useState('');
  const [addingToParentId, setAddingToParentId] = useState<string | null | 'root'>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [collapsedFolders, setCollapsedFolders] = useState<Set<string>>(new Set());

  const symbol = currency === 'LKR' ? 'Rs.' : currency === 'USD' ? '$' : '€';

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    bills.forEach(bill => {
      if (bill.folder_id) {
        counts[bill.folder_id] = (counts[bill.folder_id] || 0) + 1;
      }
    });
    return counts;
  }, [bills]);

  const uncategorizedCount = useMemo(() => {
    return bills.filter(b => !b.folder_id).length;
  }, [bills]);

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDragStart = (e: React.DragEvent, id: string, type: 'bill' | 'folder') => {
    e.dataTransfer.setData('id', id);
    e.dataTransfer.setData('type', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent, folderId: string | null) => {
    e.preventDefault();
    setDragOverId(null);
    const id = e.dataTransfer.getData('id');
    const type = e.dataTransfer.getData('type');
    
    if (type === 'bill') {
      onMoveToFolder(id, folderId);
    } else if (type === 'folder' && folderId !== null && id !== folderId) {
      onMoveFolder?.(id, folderId);
    }
  };

  const filteredBills = useMemo(() => {
    return bills.filter(bill => {
      const matchesSearch = 
        bill.provider.toLowerCase().includes(search.toLowerCase()) ||
        bill.description?.toLowerCase().includes(search.toLowerCase()) ||
        bill.category.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || bill.status === statusFilter;
      
      const matchesFolder = 
        selectedFolderId === 'all' || 
        (selectedFolderId === 'none' && !bill.folder_id) ||
        bill.folder_id === selectedFolderId;

      return matchesSearch && matchesStatus && matchesFolder;
    });
  }, [bills, search, statusFilter, selectedFolderId]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case BillCategory.ELECTRICITY: return <Zap size={18} className="text-amber-500" />;
      case BillCategory.WATER: return <Droplets size={18} className="text-blue-500" />;
      case BillCategory.INTERNET: return <Globe size={18} className="text-indigo-500" />;
      case BillCategory.TRASH: return <Trash size={18} className="text-emerald-500" />;
      default: return <MoreHorizontal size={18} className="text-gray-400" />;
    }
  };

  const getStatusInfo = (status: BillStatus) => {
    switch (status) {
      case BillStatus.PAID: return { icon: <CheckCircle2 size={12} />, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' };
      case BillStatus.OVERDUE: return { icon: <AlertCircle size={12} />, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' };
      default: return { icon: <Clock size={12} />, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' };
    }
  };

  const renderFolderItem = (folder: Folder, depth: number = 0) => {
    const hasChildren = folders.some(f => f.parent_id === folder.id);
    const isCollapsed = collapsedFolders.has(folder.id);
    const children = folders.filter(f => f.parent_id === folder.id);
    const count = folderCounts[folder.id] || 0;

    return (
      <div key={folder.id} className="space-y-0.5">
        <div 
          className="group relative"
          onDragOver={(e) => { e.preventDefault(); setDragOverId(folder.id); }}
          onDragLeave={() => setDragOverId(null)}
          onDrop={(e) => handleDrop(e, folder.id)}
        >
          {editingFolderId === folder.id ? (
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (editingFolderName.trim()) {
                  onRenameFolder(folder.id, editingFolderName.trim());
                  setEditingFolderId(null);
                }
              }} 
              className="flex items-center gap-1 p-1 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800 ml-4"
            >
              <input 
                autoFocus
                className="flex-1 px-2 py-1 text-sm outline-none dark:bg-gray-800 dark:text-white"
                value={editingFolderName}
                onChange={(e) => setEditingFolderName(e.target.value)}
                onBlur={() => setEditingFolderId(null)}
              />
              <button type="submit" className="p-1 text-green-600"><Check size={14} /></button>
            </form>
          ) : (
            <div 
              draggable
              onDragStart={(e) => handleDragStart(e, folder.id, 'folder')}
              style={{ paddingLeft: `${depth * 12 + 12}px` }}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all cursor-pointer group/item ${
                selectedFolderId === folder.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 font-bold' 
                  : dragOverId === folder.id 
                    ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-dashed border-blue-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              onClick={() => {
                setSelectedFolderId(folder.id);
                setIsFolderMenuOpen(false);
              }}
            >
              <div 
                onClick={(e) => toggleCollapse(folder.id, e)} 
                className={`p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded transition-transform ${isCollapsed ? '' : 'rotate-0'}`}
              >
                {hasChildren ? (
                  isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />
                ) : <div className="w-[14px]" />}
              </div>
              
              <FolderIcon size={16} className={selectedFolderId === folder.id ? 'text-white' : 'text-blue-500'} />
              <span className="text-sm truncate flex-1">{folder.name}</span>
              
              <div className="flex items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  selectedFolderId === folder.id ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                }`}>
                  {count}
                </span>
                
                {/* Actions Menu */}
                <div className="lg:hidden lg:group-hover/item:flex flex items-center gap-1">
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setAddingToParentId(folder.id);
                    }}
                    title="Add Subfolder"
                    className="p-1 text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                  >
                    <PlusSquare size={14} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDeleteFolder(folder.id); }}
                    title="Delete"
                    className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isCollapsed && children.length > 0 && (
          <div className="border-l-2 border-gray-100 dark:border-gray-800 ml-4 pl-1 transition-all">
            {children.map(child => renderFolderItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const FolderSidebar = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between px-2 mb-4">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Collections</h2>
          <button 
            onClick={() => setAddingToParentId('root')}
            className="p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 rounded-lg transition-colors"
            title="Add New Collection"
          >
            <FolderPlus size={18} />
          </button>
        </div>

        <div className="space-y-1">
          <button 
            onClick={() => { setSelectedFolderId('all'); setIsFolderMenuOpen(false); }}
            onDragOver={(e) => { e.preventDefault(); setDragOverId('all'); }}
            onDragLeave={() => setDragOverId(null)}
            onDrop={(e) => handleDrop(e, null)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
              selectedFolderId === 'all' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 font-bold' 
                : dragOverId === 'all'
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-dashed border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="w-6 flex justify-center"><LayoutGrid size={18} /></div>
            <span className="text-sm flex-1 text-left">Overview</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
              selectedFolderId === 'all' ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
            }`}>
              {bills.length}
            </span>
          </button>

          <button 
            onClick={() => { setSelectedFolderId('none'); setIsFolderMenuOpen(false); }}
            onDragOver={(e) => { e.preventDefault(); setDragOverId('none'); }}
            onDragLeave={() => setDragOverId(null)}
            onDrop={(e) => handleDrop(e, null)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
              selectedFolderId === 'none' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 font-bold' 
                : dragOverId === 'none'
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-dashed border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="w-6 flex justify-center"><AlertCircle size={18} /></div>
            <span className="text-sm flex-1 text-left">Uncategorized</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
              selectedFolderId === 'none' ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
            }`}>
              {uncategorizedCount}
            </span>
          </button>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-4 space-y-1">
            <h3 className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Folders</h3>
            {folders.filter(f => !f.parent_id).map(folder => renderFolderItem(folder))}
            {folders.filter(f => !f.parent_id).length === 0 && (
              <p className="px-4 py-2 text-xs text-gray-400 italic">No folders created yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-24 md:pb-0 h-full relative">
      {/* Mobile Drawer Backdrop */}
      {isFolderMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity"
          onClick={() => setIsFolderMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop static, Mobile absolute/drawer */}
      <aside className={`
        fixed lg:static top-0 left-0 h-full lg:h-auto w-72 lg:w-72 bg-white dark:bg-gray-900 lg:bg-transparent dark:lg:bg-transparent
        z-[60] lg:z-0 p-6 lg:p-0 transition-transform duration-300 transform
        ${isFolderMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        border-r border-gray-100 dark:border-gray-800 lg:border-none
      `}>
        <div className="flex lg:hidden items-center justify-between mb-8">
          <h2 className="text-xl font-black dark:text-white">Collections</h2>
          <button onClick={() => setIsFolderMenuOpen(false)} className="p-2 text-gray-400">
            <X size={24} />
          </button>
        </div>
        <FolderSidebar />
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full space-y-4">
        {/* Mobile Header & Filters */}
        <div className="lg:hidden sticky top-0 bg-gray-50/95 dark:bg-gray-950/95 backdrop-blur-sm z-10 pt-2 pb-4 space-y-3 px-1">
          <div className="flex items-center justify-between gap-3">
             <button 
              onClick={() => setIsFolderMenuOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm text-sm font-bold text-gray-700 dark:text-gray-300"
            >
              <FolderIcon size={18} className="text-blue-500" />
              Folders
              <ChevronDown size={14} className="text-gray-400" />
            </button>
            
            <div className="flex-1 flex items-center justify-end">
              <span className="text-xs font-black text-gray-400 uppercase tracking-widest mr-2">
                {selectedFolderId === 'all' ? 'All' : folders.find(f => f.id === selectedFolderId)?.name || 'Uncategorized'}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search provider..." 
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm text-sm outline-none focus:ring-2 focus:ring-blue-500/20 dark:text-white"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setStatusFilter(statusFilter === 'all' ? BillStatus.UNPAID : 'all')}
              className={`p-3 rounded-2xl border transition-all ${statusFilter !== 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 text-gray-400 border-gray-100 dark:border-gray-800'}`}
            >
              <Filter size={18} />
            </button>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex justify-between items-center px-1">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              {selectedFolderId === 'all' ? 'Bill Ledger' : 
               selectedFolderId === 'none' ? 'Uncategorized' : 
               folders.find(f => f.id === selectedFolderId)?.name}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{filteredBills.length} records matching your view</p>
          </div>
          <button 
            onClick={onAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
          >
            <Plus size={24} strokeWidth={3} />
            Add Entry
          </button>
        </div>

        {/* List View (Mobile) */}
        <div className="lg:hidden space-y-1">
          {filteredBills.length > 0 ? filteredBills.map((bill) => {
            const status = getStatusInfo(bill.status);
            return (
              <div 
                key={bill.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, bill.id, 'bill')}
                className="bg-white dark:bg-gray-900 p-4 rounded-[24px] border border-gray-50 dark:border-gray-800 flex items-center gap-4 active:scale-[0.98] transition-all mb-2 shadow-sm cursor-grab active:cursor-grabbing"
                onClick={() => onEdit(bill)}
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0 shadow-inner">
                  {getCategoryIcon(bill.category)}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white truncate text-base leading-tight">{bill.provider}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-lg ${status.bg} ${status.color}`}>
                      {bill.status}
                    </span>
                    <span className="text-gray-400 text-xs">•</span>
                    <span className="text-gray-400 dark:text-gray-500 text-[11px] font-bold">Due {new Date(bill.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end gap-1">
                  <div className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 mr-0.5">{symbol}</span>
                    {bill.amount.toLocaleString()}
                  </div>
                  <div className="flex gap-1">
                    {bill.status !== BillStatus.PAID && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(bill.id, BillStatus.PAID);
                        }}
                        className="p-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                        title="Mark as Paid"
                      >
                        <CheckCircle2 size={16} />
                      </button>
                    )}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(bill);
                      }}
                      className="p-1.5 bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 rounded-lg"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(bill.id);
                      }}
                      className="p-1.5 bg-red-50 dark:bg-red-900/20 text-red-400 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="py-24 flex flex-col items-center justify-center text-gray-300 dark:text-gray-600">
               <div className="p-6 bg-gray-100 dark:bg-gray-800 rounded-full mb-4 shadow-inner">
                 <Search size={40} />
               </div>
               <p className="font-black text-lg">No records found</p>
               <p className="text-sm">Check your filter or selection</p>
            </div>
          )}
        </div>

        {/* Table View (Desktop) */}
        <div className="hidden lg:block bg-white dark:bg-gray-900 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 dark:bg-gray-800/50 text-xs uppercase text-gray-400 dark:text-gray-500 font-black tracking-widest border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="w-10"></th>
                <th className="px-6 py-6">Provider & Notes</th>
                <th className="px-10 py-6">Category</th>
                <th className="px-10 py-6">Due Date</th>
                <th className="px-10 py-6">Amount</th>
                <th className="px-10 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredBills.map((bill) => (
                <tr 
                  key={bill.id} 
                  draggable
                  onDragStart={(e) => handleDragStart(e, bill.id, 'bill')}
                  className="hover:bg-blue-50/20 dark:hover:bg-blue-900/10 transition-colors group cursor-grab active:cursor-grabbing"
                >
                  <td className="pl-6 text-gray-300 dark:text-gray-700">
                    <GripVertical size={18} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </td>
                  <td className="px-6 py-6">
                    <div className="font-bold text-gray-900 dark:text-white text-base">{bill.provider}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate max-w-[200px]">{bill.description || 'No notes added'}</div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 font-bold">
                      <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-xl group-hover:scale-110 transition-transform">
                        {getCategoryIcon(bill.category)}
                      </div>
                      {bill.category}
                    </div>
                  </td>
                  <td className="px-10 py-6 text-sm text-gray-500 dark:text-gray-400 font-bold">{new Date(bill.due_date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                  <td className="px-10 py-6">
                    <div className="text-lg font-black text-gray-900 dark:text-white tracking-tight">{symbol} {bill.amount.toLocaleString()}</div>
                    <div className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${getStatusInfo(bill.status).color}`}>
                      {bill.status}
                    </div>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                      {bill.status !== BillStatus.PAID && (
                        <button 
                          onClick={() => onUpdateStatus(bill.id, BillStatus.PAID)}
                          className="p-3 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-2xl transition-all"
                          title="Mark as Paid"
                        >
                          <CheckCircle2 size={18} />
                        </button>
                      )}
                      <button onClick={() => onEdit(bill)} className="p-3 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-2xl transition-all"><Edit2 size={18} /></button>
                      <button onClick={() => onDelete(bill.id)} className="p-3 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl transition-all"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={onAdd}
        className="lg:hidden fixed bottom-24 right-6 w-16 h-16 bg-blue-600 text-white rounded-[24px] shadow-[0_15px_30px_-5px_rgba(37,99,235,0.4)] flex items-center justify-center z-40 active:scale-90 transition-all"
      >
        <Plus size={36} strokeWidth={3} />
      </button>

      {/* New Folder Modal */}
      {addingToParentId !== null && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <form onSubmit={(e) => {
            e.preventDefault();
            if (newFolderName.trim()) {
              onAddFolder(newFolderName.trim(), addingToParentId === 'root' ? null : addingToParentId);
              setNewFolderName('');
              setAddingToParentId(null);
            }
          }} className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-[40px] p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                <FolderPlus size={32} />
              </div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {addingToParentId === 'root' ? 'New Collection' : 'New Subfolder'}
              </h3>
              <p className="text-gray-400 text-xs">
                {addingToParentId === 'root' ? 'Create a top-level collection' : `Adding to ${folders.find(f => f.id === addingToParentId)?.name}`}
              </p>
            </div>
            <input 
              autoFocus
              className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl outline-none focus:ring-4 focus:ring-blue-500/10 text-center font-bold dark:text-white"
              placeholder="e.g. Household"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => setAddingToParentId(null)} className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-50 dark:hover:bg-gray-800 rounded-3xl transition-colors">Cancel</button>
              <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-3xl font-black">Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BillList;
