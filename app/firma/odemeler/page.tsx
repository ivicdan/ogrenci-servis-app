"use client";
import { useEffect, useState } from "react";
import { CreditCard, AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { CopyPhone } from "@/components/copy-phone";
import Link from "next/link";

interface Payment {
  id: string;
  amount: string;
  dueDate: string;
  paidDate: string | null;
  method: string | null;
  status: string;
  student: {
    firstName: string;
    lastName: string;
    parent: { firstName: string; lastName: string; phone: string } | null;
  };
}

interface StudentOption {
  id: string;
  firstName: string;
  lastName: string;
}

interface OverdueParent {
  parentId: string;
  parentName: string;
  studentId: string;
  studentName: string;
  paymentDay: number;
  daysLate: number;
}

const methodMap: Record<string, string> = {
  CASH: "Nakit", BANK_TRANSFER: "Havale/EFT",
};

const tabs = [
  { key: "OVERDUE",   label: "Gecikmiş" },
  { key: "APPROVED",  label: "Onaylananlar" },
];

export default function FirmaOdemeler() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [overdueParents, setOverdueParents] = useState<OverdueParent[]>([]);
  const [filter, setFilter] = useState("APPROVED");

  // Yeni ödeme ekle modal
  const [addOpen, setAddOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentOptions, setStudentOptions] = useState<StudentOption[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [addForm, setAddForm] = useState({
    studentId: "",
    amount: "",
    paidDate: new Date().toISOString().slice(0, 10),
    method: "BANK_TRANSFER",
  });
  const [adding, setAdding] = useState(false);

  useEffect(() => { loadPayments(); }, [filter]);

  useEffect(() => {
    if (!addOpen) return;
    const t = setTimeout(() => {
      apiFetch<StudentOption[]>(`/api/firma/ogrenciler?search=${encodeURIComponent(studentSearch)}`).then(({ data }) => {
        if (data) setStudentOptions(data);
      });
    }, 250);
    return () => clearTimeout(t);
  }, [addOpen, studentSearch]);

  useEffect(() => {
    if (filter === "OVERDUE") {
      apiFetch<OverdueParent[]>("/api/firma/odemesi-gecikenler").then(({ data }) => {
        if (data) setOverdueParents(data);
      });
    }
  }, [filter]);

  async function loadPayments() {
    const { data } = await apiFetch<Payment[]>(`/api/firma/odeme?status=${filter}`);
    if (data) setPayments(data);
  }

  async function handleAddPayment() {
    if (!addForm.studentId) return toast.error("Öğrenci seçin.");
    const parsed = parseFloat(addForm.amount.replace(",", "."));
    if (!addForm.amount || isNaN(parsed) || parsed <= 0) return toast.error("Geçerli bir tutar girin.");
    setAdding(true);
    const { error } = await apiFetch("/api/firma/odeme", {
      method: "POST",
      body: JSON.stringify({ ...addForm, amount: parsed }),
    });
    setAdding(false);
    if (error) return toast.error(error);
    toast.success("Ödeme eklendi.");
    setAddOpen(false);
    setAddForm({ studentId: "", amount: "", paidDate: new Date().toISOString().slice(0, 10), method: "BANK_TRANSFER" });
    setStudentSearch("");
    setShowSuggestions(false);
    loadPayments();
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">Ödemeler</h1>
        <Button size="sm" onClick={() => setAddOpen(true)} className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-1" /> Yeni Ödeme Ekle
        </Button>
      </div>

      {/* Sekmeler */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === t.key
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {t.key === "OVERDUE" && (
              <AlertTriangle className="w-3.5 h-3.5 inline mr-1 text-red-400" />
            )}
            {t.label}
          </button>
        ))}
      </div>

      {/* Ödeme kartları */}
      <div className="space-y-3">
        {payments.length === 0 && filter !== "OVERDUE" && (
          <div className="text-center py-12 text-gray-400">
            <CreditCard className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p>Bu kategoride ödeme yok</p>
          </div>
        )}

        {payments.map((p) => (
          <div
            key={p.id}
            className={`bg-white rounded-2xl p-4 shadow-sm border ${
              filter === "OVERDUE" ? "border-red-100" : "border-gray-100"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-gray-900">
                  {p.student.firstName} {p.student.lastName}
                </p>
                {p.student.parent && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 flex-wrap">
                    <span>
                      Veli: {p.student.parent.firstName} {p.student.parent.lastName}
                    </span>
                    {p.student.parent.phone && (
                      <CopyPhone phone={p.student.parent.phone} className="text-blue-500" />
                    )}
                  </div>
                )}
              </div>
              <StatusBadge status={p.status} filter={filter} />
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm space-y-0.5">
                <p className="font-medium text-gray-900">
                  {Number(p.amount).toLocaleString("tr-TR")} TL
                </p>
                {p.paidDate && (
                  <p className="text-xs text-gray-500">
                    Ödeme: {new Date(p.paidDate).toLocaleDateString("tr-TR")}
                    {p.method && ` · ${methodMap[p.method]}`}
                  </p>
                )}
                {filter === "OVERDUE" && (
                  <p className="text-xs text-red-500">
                    Son ödeme: {new Date(p.dueDate).toLocaleDateString("tr-TR")}
                  </p>
                )}
              </div>

            </div>
          </div>
        ))}

        {/* Gecikmiş veliler */}
        {filter === "OVERDUE" && overdueParents.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
              Ödeme Günü Geçenler
            </p>
            <div className="space-y-2">
              {overdueParents.map((o) => (
                <Link
                  key={o.studentId}
                  href={`/firma/ogrenciler/${o.studentId}`}
                  className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-red-100 hover:bg-red-50 transition-all"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{o.studentName}</p>
                    <p className="text-xs text-gray-500">
                      {o.parentName} · Her ayın {o.paymentDay}. günü
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-lg flex-shrink-0">
                    {o.daysLate} gün geç
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {filter === "OVERDUE" && payments.length === 0 && overdueParents.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <CreditCard className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p>Gecikmiş ödeme yok</p>
          </div>
        )}
      </div>

      {/* Yeni ödeme ekle modal */}
      {addOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-3">
            <h2 className="text-lg font-bold text-gray-900">Yeni Ödeme Ekle</h2>

            <div className="relative">
              <Label>Öğrenci</Label>
              <Input
                placeholder="Öğrenci adıyla ara..."
                value={studentSearch}
                onChange={(e) => {
                  setStudentSearch(e.target.value);
                  setAddForm({ ...addForm, studentId: "" });
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                autoComplete="off"
                className="mt-1"
              />
              {showSuggestions && !addForm.studentId && studentOptions.length > 0 && (
                <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg">
                  {studentOptions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setAddForm({ ...addForm, studentId: s.id });
                        setStudentSearch(`${s.firstName} ${s.lastName}`);
                        setShowSuggestions(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      {s.firstName} {s.lastName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label>Tutar (TL)</Label>
              <Input
                type="number" min="1" step="0.01" placeholder="Örn: 1500"
                value={addForm.amount}
                onChange={(e) => setAddForm({ ...addForm, amount: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Ödeme Tarihi</Label>
              <Input
                type="date" value={addForm.paidDate}
                onChange={(e) => setAddForm({ ...addForm, paidDate: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Ödeme Şekli</Label>
              <Select value={addForm.method} onValueChange={(v) => setAddForm({ ...addForm, method: v ?? "BANK_TRANSFER" })}>
                <SelectTrigger className="mt-1">
                  <SelectValue>{addForm.method === "CASH" ? "Nakit" : "Havale/EFT"}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Havale/EFT</SelectItem>
                  <SelectItem value="CASH">Nakit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => { setAddOpen(false); setStudentSearch(""); }}
                disabled={adding}
              >
                İptal
              </Button>
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={handleAddPayment}
                disabled={adding}
              >
                {adding ? "Ekleniyor..." : "Ekle"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status, filter }: { status: string; filter: string }) {
  if (filter === "OVERDUE") {
    return (
      <Badge variant="secondary" className="text-xs text-red-600 bg-red-50">
        Gecikmiş
      </Badge>
    );
  }
  const map: Record<string, { label: string; className: string }> = {
    APPROVED: { label: "Onaylandı", className: "bg-green-100 text-green-700" },
  };
  const s = map[status] ?? { label: status, className: "bg-gray-100 text-gray-700" };
  return (
    <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${s.className}`}>
      {s.label}
    </span>
  );
}
