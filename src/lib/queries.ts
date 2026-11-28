import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "./supabase";
import type { Invoice, Milestone, Profile, Project, Ticket, Update } from "./types";

// RLS decides what each user sees: clients get only their rows, admins get everything.
async function run<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data as T;
}

export const useProjects = () =>
  useQuery({
    queryKey: ["projects"],
    queryFn: () =>
      run<Project[]>(
        supabase.from("projects").select("*, milestones(*)").order("created_at", { ascending: false }).order("sort", { referencedTable: "milestones" })
      ),
  });

export const useInvoices = () =>
  useQuery({ queryKey: ["invoices"], queryFn: () => run<Invoice[]>(supabase.from("invoices").select("*").order("issued", { ascending: false })) });

export const useTickets = () =>
  useQuery({ queryKey: ["tickets"], queryFn: () => run<Ticket[]>(supabase.from("tickets").select("*").order("created_at", { ascending: false })) });

export const useUpdates = () =>
  useQuery({ queryKey: ["updates"], queryFn: () => run<Update[]>(supabase.from("updates").select("*").order("created_at", { ascending: false }).limit(50)) });

export const useClients = () =>
  useQuery({
    queryKey: ["clients"],
    queryFn: () => run<Profile[]>(supabase.from("profiles").select("*").eq("role", "client").order("created_at", { ascending: false })),
  });

/** Live updates: refetch the matching query whenever a row changes. */
export function useRealtime(tables: string[]) {
  const qc = useQueryClient();
  const key = tables.join(",");
  useEffect(() => {
    const ch = supabase.channel("rt-" + key + "-" + Math.random().toString(36).slice(2));
    for (const t of tables) {
      ch.on("postgres_changes", { event: "*", schema: "public", table: t }, () => {
        qc.invalidateQueries({ queryKey: [t === "milestones" ? "projects" : t] });
      });
    }
    ch.subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, qc]);
}

/** Generic insert/update/delete helper that refreshes the given query afterwards. */
export function useWrite(table: string, invalidate: string[] = [table]) {
  const qc = useQueryClient();
  const done = () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const insert = useMutation({
    mutationFn: (row: Record<string, unknown>) => run<Record<string, unknown>>(supabase.from(table).insert(row).select().single()),
    onSuccess: done,
  });
  const update = useMutation({
    mutationFn: ({ id, ...patch }: { id: string } & Record<string, unknown>) => run<Record<string, unknown>>(supabase.from(table).update(patch).eq("id", id).select().single()),
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: (id: string) => run(supabase.from(table).delete().eq("id", id)),
    onSuccess: done,
  });
  return { insert, update, remove };
}

export type { Milestone };
