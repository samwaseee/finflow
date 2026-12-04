"use client";

import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, Receipt, Wallet,
  DollarSign, CalendarDays, Tag, AlignLeft,
} from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import { toast } from "react-hot-toast";

type Expense = {
  id: string;
  category: string;
  amount: number;
  date: string;
  notes: string | null;
};

type FormData = {
  category: string;
  amount: string;
  date: string;
  notes: string;
};

const CATEGORIES = [
  "Software & Tools", "Marketing", "Salaries", "Office & Rent",
  "Travel", "Hardware", "Taxes & Fees", "Other",
];

const CATEGORY_STYLES: Record<string, string> = {
  "Software & Tools": "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700/50",
  "Marketing": "bg-fuchsia-50 dark:bg-fuchsia-900/30 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-200 dark:border-fuchsia-700/50",
  "Salaries": "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700/50",
  "Office & Rent": "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700/50",
  "Travel": "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-700/50",
  "Hardware": "bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-700/50",
  "Taxes & Fees": "bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700/50",
  "Other": "bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600",
};

const empty: FormData = {
  category: CATEGORIES[0],
  amount: "",
  date: new Date().toISOString().split("T")[0],
  notes: "",
};

const inputClass = `
  w-full border border-gray-300 dark:border-slate-600
  bg-white dark:bg-slate-700
  text-gray-900 dark:text-gray-100
  placeholder-gray-400 dark:placeholder-gray-500
  rounded-xl py-2.5 text-sm
  focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
  transition-all
`;

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState<FormData>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState("ALL");

  async function fetchExpenses() {
    try {
      setFetchError("");
      const res = await fetch("/api/expenses");
      if (!res.ok) throw new Error("Failed to fetch");
      setExpenses(await res.json());
    } catch {
      setFetchError("Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchExpenses(); }, []);

  function openCreate() {
    setEditing(null); setForm(empty); setError(""); setModalOpen(true);
  }

  function openEdit(expense: Expense) {
    setEditing(expense);
    setForm({
      category: expense.category,
      amount: String(expense.amount),
      date: new Date(expense.date).toISOString().split("T")[0],
      notes: expense.notes || "",
    });
    setError(""); setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    const url = editing ? `/api/expenses/${editing.id}` : "/api/expenses";
    const method = editing ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
      });
      if (res.ok) {
        await fetchExpenses();
        setModalOpen(false);
        toast.success(editing ? "Expense updated" : "Expense added");
      } else {
        const data = await res.json();
        toast.error(data.error || "Something went wrong");
      }
    } catch { setError("Failed to save expense."); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    toast((t) => (
      <div className="flex items-center gap-3">
        <span>Delete this expense?</span>
        <div className="flex gap-2">
          <button
            onClick={() => { toast.dismiss(t.id); confirmDelete(id); }}
            className="bg-red-600 text-white text-xs px-2.5 py-1 rounded-lg font-medium hover:bg-red-700"
          >
            Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-lg font-medium hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </div>
    ), { duration: 6000 });
  }

  async function confirmDelete(id: string) {
    setDeletingId(id);
    const toastId = toast.loading("Deleting...");
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    await fetchExpenses();
    toast.success("Expense deleted", { id: toastId });
    setDeletingId(null);
  }

  const filtered = filterCategory === "ALL"
    ? expenses
    : expenses.filter((e) => e.category === filterCategory);

  const total = filtered.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-sm">
              <Wallet size={24} strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              Expenses
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Showing{" "}
            <strong className="text-gray-900 dark:text-gray-100 font-semibold">
              {filtered.length}
            </strong>{" "}
            record{filtered.length !== 1 ? "s" : ""} totaling{" "}
            <strong className="text-blue-600 dark:text-blue-400 font-semibold text-lg">
              ${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </strong>
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 hover:shadow-md transition-all active:scale-95 w-full md:w-auto"
        >
          <Plus size={18} strokeWidth={2.5} />
          New Expense
        </button>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {["ALL", ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all border ${filterCategory === cat
                ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 border-gray-900 dark:border-gray-100 shadow-md"
                : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading expenses..." />
      ) : fetchError ? (
        <ErrorState message={fetchError} onRetry={fetchExpenses} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses found"
          description={
            filterCategory === "ALL"
              ? "Start tracking your business expenses to get better financial insights."
              : `No expenses in the ${filterCategory} category yet.`
          }
          action={
            filterCategory === "ALL" ? (
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Plus size={16} />
                Add first expense
              </button>
            ) : undefined
          }
        />
      ) : (
        /* Table */
        <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/30">
                  <th className="px-6 py-4 font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-xs">Category</th>
                  <th className="px-6 py-4 font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-xs">Date</th>
                  <th className="px-6 py-4 font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-xs">Notes</th>
                  <th className="px-6 py-4 font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-xs text-right">Amount</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                {filtered.map((expense) => (
                  <tr
                    key={expense.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-slate-700/40 transition-colors group"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${CATEGORY_STYLES[expense.category] ?? CATEGORY_STYLES["Other"]
                        }`}>
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400 font-medium">
                      {new Date(expense.date).toLocaleDateString("en-US", {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 max-w-xs truncate">
                      {expense.notes ? (
                        <span className="truncate">{expense.notes}</span>
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600 italic">No notes added</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-semibold text-gray-900 dark:text-gray-100">
                      ${Number(expense.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEdit(expense)}
                          className="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          disabled={deletingId === expense.id}
                          className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Modal header */}
            <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-700/30">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {editing ? "Edit Expense" : "Add New Expense"}
              </h2>
            </div>

            {/* Modal body */}
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Tag size={16} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={`${inputClass} pl-10 pr-4 appearance-none`}
                      required
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Amount <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign size={16} className="text-gray-400 dark:text-gray-500" />
                      </div>
                      <input
                        type="number" min="0" step="0.01"
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        placeholder="0.00"
                        className={`${inputClass} pl-10 pr-4`}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <CalendarDays size={16} className="text-gray-400 dark:text-gray-500" />
                      </div>
                      <input
                        type="date"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                        className={`${inputClass} pl-10 pr-4`}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Notes <span className="text-gray-400 dark:text-gray-500 font-normal ml-1">(Optional)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <AlignLeft size={16} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <textarea
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="What was this expense for?"
                      rows={3}
                      className={`${inputClass} pl-10 pr-4 resize-none`}
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-medium border border-red-100 dark:border-red-800/50">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-blue-600 text-white rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    {saving ? "Saving..." : editing ? "Save Changes" : "Add Expense"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}