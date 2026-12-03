"use client";
import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { apiFetch, setToken, setUserType, getToken, getUserType } from "@/lib/api-client";

const STORAGE_KEY = "veli_remember";

function VeliGirisInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!searchParams.get("reason") && getToken() && getUserType() === "PARENT") {
      router.replace("/veli/dashboard");
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) { setForm(JSON.parse(saved)); setRemember(true); }
    } catch {}
    if (searchParams.get("reason") === "session") {
      toast.error("Başka bir cihazdan giriş yapıldı. Oturumunuz kapatıldı.", { duration: 6000 });
    }
  }, [searchParams, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await apiFetch<{ token: string; parent?: { students?: Array<{ id: string }> } }>("/api/auth/veli/giris",
      { method: "POST", body: JSON.stringify(form) });
    setLoading(false);
    if (error) return toast.error(error);
    if (data?.token) {
      remember ? localStorage.setItem(STORAGE_KEY, JSON.stringify(form)) : localStorage.removeItem(STORAGE_KEY);
      setToken(data.token);
      setUserType("PARENT");
      // İlk öğrencinin ID'sini aktif öğrenci olarak kaydet
      const firstStudentId = data.parent?.students?.[0]?.id;
      if (firstStudentId) localStorage.setItem("veli_student_id", firstStudentId);
      router.push("/veli/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-violet-100">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-6">
        <Link href="/" className="flex justify-center mb-6">
          <img src="/logo.svg" alt="ogrenciservisi.online" className="w-32 h-auto" />
        </Link>
        <h1 className="text-xl font-bold text-center text-gray-900 mb-1">Veli Girişi</h1>
        <p className="text-center text-gray-500 text-sm mb-6">Telefon numaranızla giriş yapın</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="phone">Telefon Numarası</Label>
            <Input
              id="phone"
              placeholder="05XX XXX XX XX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 11) })}
              inputMode="numeric"
              maxLength={11}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="password">Şifre</Label>
            <div className="relative mt-1">
              <Input id="password" type={showPass ? "text" : "password"} placeholder="Kayıt şifreniz"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-purple-600" />
              <span className="text-sm text-gray-600">Beni hatırla</span>
            </label>
            <button type="button" onClick={() => setForgotOpen(true)}
              className="text-sm text-purple-600 hover:underline">Şifremi Unuttum</button>
          </div>
          <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={loading}>
            {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          Kayıtlı değil misiniz?{" "}
          <Link href="/veli/kayit" className="text-purple-600 font-medium">Kayıt Ol</Link>
        </div>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader><DialogTitle>Şifremi Unuttum</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">
            Şifrenizi unuttuysanız çocuğunuzun kayıtlı olduğu servis firmasıyla iletişime geçin.
            Firma yöneticisi sisteme yeniden kayıt oluşturmanıza yardımcı olabilir.
          </p>
          <Button onClick={() => setForgotOpen(false)} className="w-full mt-2 bg-purple-600 hover:bg-purple-700">Tamam</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function VeliGiris() {
  return (
    <Suspense>
      <VeliGirisInner />
    </Suspense>
  );
}
