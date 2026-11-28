export type Role = "admin" | "client";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  company: string;
  phone: string;
  gstin: string;
  role: Role;
  created_at: string;
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  due_date: string | null;
  status: "pending" | "current" | "done";
  sort: number;
}

export interface Project {
  id: string;
  code: string;
  client_id: string;
  title: string;
  service: string;
  stage: number;
  progress: number;
  start_date: string | null;
  due_date: string | null;
  manager: string;
  created_at: string;
  milestones?: Milestone[];
}

export interface Invoice {
  id: string;
  number: string;
  client_id: string;
  project_id: string | null;
  title: string;
  amount: number;
  issued: string;
  due: string | null;
  status: "due" | "paid";
  created_at: string;
}

export interface Ticket {
  id: string;
  code: string;
  client_id: string;
  project_id: string | null;
  subject: string;
  details: string;
  priority: "Low" | "Normal" | "High";
  status: "open" | "progress" | "resolved";
  created_at: string;
}

export interface Update {
  id: string;
  client_id: string;
  project_id: string | null;
  author: string;
  message: string;
  created_at: string;
}

export const STAGES = ["Understand", "Design", "Develop", "Launch", "Grow"] as const;
export const SERVICES = ["Website Development", "Mobile Applications", "Business Software", "UI/UX & Product Design"] as const;
