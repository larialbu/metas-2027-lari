"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !payload.ok) {
        setErrorMsg(payload.error ?? "Usuário ou senha inválidos.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMsg("Erro de conexão. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f4] px-6 py-12 text-[#141923]">
      <div className="w-full max-w-[340px]">
        <header className="mb-8 space-y-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#141923] font-mono text-xs font-bold text-white">
              LA
            </span>
            <span className="text-[#141923]">Metas 2027</span>
            <span className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#525a69]">
              metas.laricode
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923]">
            Bem-vinda, Lari
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-medium text-[#525a69]"
            >
              Usuário
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="laridevcode"
              className="mt-1.5 w-full rounded-xl border border-[#e4dfd4] bg-white px-3.5 py-2.5 text-sm text-[#141923] placeholder:text-[#78808f]/70 transition-colors focus:border-[#2455ff] focus:ring-2 focus:ring-[#2455ff]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[#525a69]"
            >
              Senha
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#e4dfd4] bg-white py-2.5 pr-11 pl-3.5 text-sm text-[#141923] placeholder:text-[#78808f]/70 transition-colors focus:border-[#2455ff] focus:ring-2 focus:ring-[#2455ff]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#78808f] transition-colors hover:bg-[#f2efe8] hover:text-[#141923] focus-visible:ring-2 focus-visible:ring-[#2455ff]/30 focus-visible:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#f04e37]/25 bg-[#f04e37]/10 px-3 py-2 text-xs font-medium text-[#d93b26]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141923] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(20,25,35,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#2455ff] focus-visible:ring-2 focus-visible:ring-[#2455ff]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f4] focus-visible:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Entrando...</span>
              </>
            ) : (
              <span>Entrar</span>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
