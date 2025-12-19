-- Create folders table
create table folders (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  name text not null
);

-- Add folder_id to bills
alter table bills add column folder_id uuid references folders(id) on delete set null;

-- Enable RLS
alter table folders enable row level security;
create policy "Public Access Folders" on folders for all using (true);

ALTER TABLE folders 
ADD COLUMN parent_id UUID REFERENCES folders(id) ON DELETE CASCADE;