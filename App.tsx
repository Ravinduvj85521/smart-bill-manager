
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BillList from './components/BillList';
import Settings from './components/Settings';
import { Bill, BillCategory, BillStatus, Folder } from './types';
import { SupabaseService } from './services/supabaseService';
import { X } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [bills, setBills] = useState<Bill[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  // Global Settings State
  const [currency, setCurrency] = useState(() => localStorage.getItem('pref_currency') || 'LKR');
  const [remindersEnabled, setRemindersEnabled] = useState(() => localStorage.getItem('pref_reminders') !== 'false');
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('pref_dark_mode') === 'true');

  useEffect(() => {
    localStorage.setItem('pref_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('pref_reminders', String(remindersEnabled));
  }, [remindersEnabled]);

  useEffect(() => {
    localStorage.setItem('pref_dark_mode', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Form State
  const initialBillState = {
    amount: 0,
    category: BillCategory.ELECTRICITY,
    due_date: new Date().toISOString().split('T')[0],
    status: BillStatus.UNPAID,
    description: '',
    provider: '',
    folder_id: null as string | null
  };
  const [formBill, setFormBill] = useState(initialBillState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [billsData, foldersData] = await Promise.all([
        SupabaseService.fetchBills(),
        SupabaseService.fetchFolders()
      ]);
      setBills(billsData || []);
      setFolders(foldersData || []);
    } catch (e) {
      console.error("Failed to load data:", e);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingBill(null);
    setFormBill(initialBillState);
    setIsModalOpen(true);
  };

  const openEditModal = (bill: Bill) => {
    setEditingBill(bill);
    setFormBill({
      amount: bill.amount,
      category: bill.category,
      due_date: bill.due_date,
      status: bill.status,
      description: bill.description || '',
      provider: bill.provider,
      folder_id: bill.folder_id || null
    });
    setIsModalOpen(true);
  };

  const handleSaveBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBill) {
        await SupabaseService.updateBill(editingBill.id, formBill);
      } else {
        await SupabaseService.addBill(formBill);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (e) {
      console.error("Save bill error:", e);
      alert("Error saving bill. Check database connection.");
    }
  };

  const handleDeleteBill = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this bill record?")) {
      return;
    }
    const originalBills = [...bills];
    setBills(prev => prev.filter(b => b.id !== id));
    try {
      await SupabaseService.deleteBill(id);
    } catch (e) {
      console.error("App.tsx: Delete bill error:", e);
      setBills(originalBills);
      alert("Delete failed. Reverting.");
    }
  };

  const handleUpdateStatus = async (id: string, status: BillStatus) => {
    try {
      await SupabaseService.updateBill(id, { status });
      setBills(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch (e) {
      console.error("Update status error:", e);
    }
  };

  const handleAddFolder = async (name: string, parentId: string | null = null) => {
    try {
      await SupabaseService.addFolder(name, parentId);
      await loadData();
    } catch (e: any) {
      console.error("Add folder error:", e);
      alert("Error creating folder.");
    }
  };

  const handleRenameFolder = async (id: string, name: string) => {
    try {
      await SupabaseService.updateFolder(id, name);
      setFolders(prev => prev.map(f => f.id === id ? { ...f, name } : f));
    } catch (e) {
      console.error("Rename folder error:", e);
      alert("Error renaming folder.");
    }
  };

  const handleMoveFolder = async (folderId: string, parentId: string | null) => {
    try {
      await SupabaseService.moveFolder(folderId, parentId);
      setFolders(prev => prev.map(f => f.id === folderId ? { ...f, parent_id: parentId } : f));
    } catch (e: any) {
      console.error("Move folder error:", e);
      alert("Error moving folder hierarchy.");
    }
  };

  const handleDeleteFolder = async (id: string) => {
    if (!window.confirm("Delete folder? Bills inside will become uncategorized.")) return;
    try {
      await SupabaseService.bulkDetachBillsFromFolder(id);
      await SupabaseService.deleteFolder(id);
      await loadData();
    } catch (e) {
      console.error("Delete folder error:", e);
      alert("Delete failed.");
    }
  };

  const handleMoveToFolder = async (billId: string, folderId: string | null) => {
    try {
      await SupabaseService.moveBillToFolder(billId, folderId);
      setBills(prev => prev.map(b => b.id === billId ? { ...b, folder_id: folderId } : b));
    } catch (e) {
      console.error("Move to folder error:", e);
      alert("Error moving bill.");
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {loading && activeTab !== 'settings' ? (
        <div className="h-64 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="font-semibold text-lg">Loading your records...</p>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && <Dashboard bills={bills} currency={currency} remindersEnabled={remindersEnabled} />}
          {activeTab === 'settings' && (
            <Settings 
              currency={currency} 
              setCurrency={setCurrency} 
              remindersEnabled={remindersEnabled} 
              setRemindersEnabled={setRemindersEnabled}
              isDarkMode={isDarkMode}
              setIsDarkMode={setIsDarkMode}
              onSync={loadData}
              isSyncing={loading}
            />
          )}
          {activeTab === 'bills' && (
            <BillList 
              bills={bills} 
              folders={folders}
              currency={currency}
              onAdd={openAddModal}
              onEdit={openEditModal}
              onDelete={handleDeleteBill}
              onUpdateStatus={handleUpdateStatus}
              onAddFolder={handleAddFolder}
              onRenameFolder={handleRenameFolder}
              onDeleteFolder={handleDeleteFolder}
              onMoveToFolder={handleMoveToFolder}
              onMoveFolder={handleMoveFolder}
            />
          )}
        </>
      )}

      {/* New/Edit Bill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[70] backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
              <h2 className="text-xl font-black text-gray-900 dark:text-white">{editingBill ? 'Edit Bill' : 'New Bill Entry'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSaveBill} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Service Provider</label>
                <input 
                  required
                  className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold dark:text-white"
                  value={formBill.provider}
                  onChange={e => setFormBill({...formBill, provider: e.target.value})}
                  placeholder="e.g. CEB, SLT Mobitel"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Amount ({currency})</label>
                  <input 
                    required
                    type="number"
                    step="0.01"
                    className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-lg dark:text-white"
                    value={formBill.amount}
                    onChange={e => setFormBill({...formBill, amount: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Category</label>
                  <select 
                    className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold dark:text-white"
                    value={formBill.category}
                    onChange={e => setFormBill({...formBill, category: e.target.value as BillCategory})}
                  >
                    {Object.values(BillCategory).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Due Date</label>
                  <input 
                    required
                    type="date"
                    className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold dark:text-white"
                    value={formBill.due_date}
                    onChange={e => setFormBill({...formBill, due_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Collection</label>
                  <select 
                    className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold dark:text-white"
                    value={formBill.folder_id || ''}
                    onChange={e => setFormBill({...formBill, folder_id: e.target.value || null})}
                  >
                    <option value="">Uncategorized</option>
                    {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Status</label>
                <div className="flex gap-2">
                  {[BillStatus.UNPAID, BillStatus.PAID, BillStatus.OVERDUE].map(status => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFormBill({...formBill, status})}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all border-2 ${
                        formBill.status === status 
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' 
                          : 'border-transparent bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Notes (Optional)</label>
                <textarea 
                  className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none font-medium text-sm dark:text-white"
                  rows={2}
                  placeholder="Add any details..."
                  value={formBill.description}
                  onChange={e => setFormBill({...formBill, description: e.target.value})}
                />
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-4 bg-blue-600 text-white rounded-[20px] font-black text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 dark:shadow-none active:scale-[0.98]"
                >
                  {editingBill ? 'Update Record' : 'Save Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
