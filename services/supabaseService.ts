
import { createClient } from '@supabase/supabase-js';
import { Bill, Folder } from '../types';

/**
 * DATABASE SCHEMA REQUIREMENT:
 * To support nested folders, run this in your Supabase SQL Editor:
 * 
 * ALTER TABLE folders ADD COLUMN parent_id UUID REFERENCES folders(id) ON DELETE CASCADE;
 */

const supabaseUrl = 'https://odxrjsvtfrcspfrycjoc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9keHJqc3Z0ZnJjc3Bmcnljam9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjgxNzAsImV4cCI6MjA4MTYwNDE3MH0.lv3teh-Y-S1-bjwKhGZSLlvFEHAtyb30AqLCB9Y9HkY';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export class SupabaseService {
  // BILLS
  static async fetchBills(): Promise<Bill[]> {
    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data as Bill[] || [];
  }

  static async addBill(bill: Omit<Bill, 'id' | 'created_at'>): Promise<Bill> {
    const { data, error } = await supabase
      .from('bills')
      .insert([bill])
      .select()
      .single();

    if (error) throw error;
    return data as Bill;
  }

  static async updateBill(id: string, updates: Partial<Bill>): Promise<Bill> {
    const { data, error } = await supabase
      .from('bills')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Bill;
  }

  static async deleteBill(id: string): Promise<void> {
    const { error } = await supabase
      .from('bills')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async moveBillToFolder(billId: string, folderId: string | null): Promise<void> {
    const { error } = await supabase
      .from('bills')
      .update({ folder_id: folderId })
      .eq('id', billId);

    if (error) throw error;
  }

  static async bulkDetachBillsFromFolder(folderId: string): Promise<void> {
    const { error } = await supabase
      .from('bills')
      .update({ folder_id: null })
      .eq('folder_id', folderId);

    if (error) throw error;
  }

  // FOLDERS
  static async fetchFolders(): Promise<Folder[]> {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data as Folder[] || [];
  }

  static async addFolder(name: string, parentId: string | null = null): Promise<Folder> {
    const payload: any = { name };
    // Only add parent_id to payload if nesting is requested
    if (parentId) {
      payload.parent_id = parentId;
    }

    const { data, error } = await supabase
      .from('folders')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  }

  static async updateFolder(id: string, name: string): Promise<Folder> {
    const { data, error } = await supabase
      .from('folders')
      .update({ name })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  }

  static async moveFolder(folderId: string, parentId: string | null): Promise<void> {
    const { error } = await supabase
      .from('folders')
      .update({ parent_id: parentId })
      .eq('id', folderId);

    if (error) throw error;
  }

  static async deleteFolder(id: string): Promise<void> {
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}
