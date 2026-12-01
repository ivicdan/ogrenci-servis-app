"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { KvkkDialog } from "@/components/kvkk-dialog";

function validatePhone(phone: string) {
  const digits = phone.replace(/[\s\-]/g, "");
  return /^\d{11}$/.test(digits) && digits[0] === "0";
}

function VeliKayitForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromApp = searchParams.get("from") === "app";

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    parentRelation: "",
    phone: "",
    password: "",
    passwordConfirm: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [kvkkChecked, setKvkkChecked] = useState(false);
  const [kvkkOpen, setKvkkOpen] = useState(false);
  const [appToken, setAppToken] = useState<string | null>(null);

  function openApp(token: string) {
    window.location.href = `servisivelim://kayit-basarili?token=${encodeURIComponent(token)}`;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return toast.error("Ad ve soyad zorunludur.");
    if (!form.parentRelation) return toast.error("Lütfen Anne veya Baba seçin.");
    if (!validatePhone(form.phone)) return toast.error("Telefon numarası 11 haneli ve 0 ile başlamalıdır.");
    if (form.password !== form.passwordConfirm) return toast.error("Şifreler eşleşmiyor.");
    if (!kvkkChecked) return toast.error("Devam etmek için KVKK metnini onaylamanız gerekmektedir.");
    setLoading(true);
    const { data, error } = await apiFetch<{ token: string; studentId?: string }>("/api/auth/veli/kayit", {
      method: "POST",
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (error) return toast.error(error);
    if (data?.token) {
      toast.success("Kayıt tamamlandı!");
      if (fromApp) {
        setAppToken(data.token);
        openApp(data.token);
        return;
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userType", "PARENT");
        if (data.studentId) localStorage.setItem("veli_student_id", data.studentId);
      }
      router.push("/veli/profil");
    }
  }

  if (appToken) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-violet-100">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-6 text-center">
          <div className="flex justify-center mb-4">
            <img src="/logo.svg" alt="ogrenciservisi.online" className="w-32 h-auto" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Kaydınız Tamamlandı!</h1>
          <p className="text-gray-500 text-sm mb-5">
            Kalan profil bilgilerinizi tamamlamak için uygulamaya dönün.
          </p>
          <Button
            className="w-full bg-purple-600 hover:bg-purple-700"
            onClick={() => openApp(appToken)}
          >
            Uygulamaya Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-violet-100">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-center mb-4">
          <img src="/logo.svg" alt="ogrenciservisi.online" className="w-32 h-auto" />
        </div>
        <h1 className="text-xl font-bold text-center text-gray-900 mb-1">Veli Kaydı</h1>
        <p className="text-center text-gray-500 text-sm mb-5">Hesabınızı oluşturun, öğrencinizi daha sonra servis firmanızın kodu ile ekleyebilirsiniz</p>

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <Label>Bu kayıt kime ait? <span className="text-red-500">*</span></Label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(["Anne", "Baba"] as const).map((rel) => (
                <button
                  key={rel}
                  type="button"
                  onClick={() => setForm({ ...form, parentRelation: rel })}
                  className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                    form.parentRelation === rel
                      ? "border-purple-600 bg-purple-50 text-purple-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {rel}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Ad <span className="text-red-500">*</span></Label>
              <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required className="mt-1" />
            </div>
            <div>
              <Label>Soyad <span className="text-red-500">*</span></Label>
              <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Cep Telefonu <span className="text-red-500">*</span></Label>
            <Input type="tel" placeholder="Lütfen başında 0 olacak şekilde yazınız"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
              required className="mt-1" maxLength={11} />
            {form.phone.length > 0 && form.phone[0] !== "0" ? (
              <p className="text-xs text-red-500 mt-1">İlk rakam 0 olmalıdır.</p>
            ) : (
              <p className="text-xs text-gray-400 mt-1">11 haneli, başında 0 ile yazınız.</p>
            )}
          </div>
          <div>
            <Label>Şifre <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <Input type={showPass ? "text" : "password"} placeholder="En az 6 karakter"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                minLength={6} required />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <Label>Şifre Tekrar <span className="text-red-500">*</span></Label>
            <Input type="password" placeholder="Şifrenizi tekrar girin"
              value={form.passwordConfirm} onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
              required className="mt-1" />
          </div>

          <div className="flex items-start gap-2 pt-1">
            <input
              type="checkbox"
              id="kvkk"
              checked={kvkkChecked}
              onChange={(e) => setKvkkChecked(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-gray-300 text-purple-600 flex-shrink-0 cursor-pointer"
            />
            <label htmlFor="kvkk" className="text-sm text-gray-600 leading-snug cursor-pointer">
              <button
                type="button"
                onClick={() => setKvkkOpen(true)}
                className="text-purple-600 font-medium hover:underline"
              >
                Kişisel Verilerin Korunması (KVKK) Aydınlatma Metni
              </button>
              {"'ni okudum ve kişisel verilerimin işlenmesine onay veriyorum."}
            </label>
          </div>

          <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 mt-1" disabled={loading || !kvkkChecked}>
            {loading ? "Kaydediliyor..." : "Kayıt Ol"}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          Hesabınız var mı?{" "}
          <Link href="/veli/giris" className="text-purple-600 font-medium">Giriş Yap</Link>
        </div>
        <div className="mt-2 text-center">
          <Link href="/" className="text-xs text-gray-400 hover:text-gray-600">← Ana sayfaya dön</Link>
        </div>
      </div>

      <KvkkDialog open={kvkkOpen} onClose={() => setKvkkOpen(false)} />
    </div>
  );
}

export default function VeliKayit() {
  return (
    <Suspense fallback={null}>
      <VeliKayitForm />
    </Suspense>
  );
}
