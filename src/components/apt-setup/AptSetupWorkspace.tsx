"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, ExternalLink, Home, Monitor, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { formatCurrencyBrl } from "@/lib/calendar-utils";
import {
  deleteWishlistItem,
  loadWishlistItems,
  upsertWishlistItem,
} from "@/lib/apt-setup-storage";
import type {
  AptSetupCategory,
  WishlistItem,
  WishlistPriority,
} from "@/types/apt-setup";
import { AreaIcon } from "../AreaIcon";

interface AptSetupWorkspaceProps {
  area: AreaMeta2027;
}

const PRIORITY_META: Record<WishlistPriority, { label: string; className: string }> = {
  alta: { label: "Alta", className: "border-rose-200 bg-rose-50 text-rose-800" },
  media: { label: "Média", className: "border-amber-200 bg-amber-50 text-amber-800" },
  baixa: { label: "Baixa", className: "border-zinc-200 bg-zinc-50 text-zinc-700" },
};

/** Workspace for Apartment and Setup shopping/wishlists with separate tabs. */
export function AptSetupWorkspace({ area }: AptSetupWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<AptSetupCategory>("apt");
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"todos" | "pendentes" | "comprados">("todos");

  const [name, setName] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [priority, setPriority] = useState<WishlistPriority>("media");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setItems(loadWishlistItems());
  }, []);

  const tabItems = useMemo(
    () => items.filter((item) => item.category === activeTab),
    [items, activeTab]
  );

  const filteredItems = useMemo(() => {
    if (statusFilter === "pendentes") return tabItems.filter((i) => !i.purchased);
    if (statusFilter === "comprados") return tabItems.filter((i) => i.purchased);
    return tabItems;
  }, [tabItems, statusFilter]);

  const pendingTotal = useMemo(
    () =>
      tabItems
        .filter((i) => !i.purchased)
        .reduce((sum, i) => sum + (typeof i.price === "number" ? i.price : 0), 0),
    [tabItems]
  );

  const purchasedTotal = useMemo(
    () =>
      tabItems
        .filter((i) => i.purchased)
        .reduce((sum, i) => sum + (typeof i.price === "number" ? i.price : 0), 0),
    [tabItems]
  );

  function handleAddItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Informe o nome do item.");
      return;
    }

    const parsedPrice = priceInput.trim() === "" ? null : Number(priceInput.replace(",", "."));
    setErrorMsg(null);

    const next = upsertWishlistItem(items, {
      category: activeTab,
      name: name.trim(),
      price: parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
      priority,
      url,
      notes,
      purchased: false,
    });

    setItems(next);
    setName("");
    setPriceInput("");
    setPriority("media");
    setUrl("");
    setNotes("");
  }

  function handleTogglePurchased(item: WishlistItem) {
    setItems(
      upsertWishlistItem(
        items,
        {
          category: item.category,
          name: item.name,
          price: item.price,
          priority: item.priority,
          url: item.url,
          notes: item.notes,
          purchased: !item.purchased,
        },
        item.id
      )
    );
  }

  function handleDeleteItem(id: string) {
    setItems(deleteWishlistItem(items, id));
  }

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#15803d]/25 bg-[#15803d]/10 text-[#15803d]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                {area.title}
              </h1>
              <p className="text-sm text-[#525a69]">
                Lista de compras e melhorias para o apartamento e para o setup de trabalho/estudos.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            casa &amp; desk
          </span>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Listas de compras Apt e Setup"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "apt"}
          onClick={() => setActiveTab("apt")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "apt"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Home className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Apartamento</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "setup"}
          onClick={() => setActiveTab("setup")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "setup"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Setup</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#525a69]">
          <span>
            Falta comprar:{" "}
            <strong className="text-[#141923]">{formatCurrencyBrl(pendingTotal)}</strong>
          </span>
          <span>·</span>
          <span>
            Já comprado:{" "}
            <strong className="text-emerald-700">{formatCurrencyBrl(purchasedTotal)}</strong>
          </span>
        </div>

        <select
          aria-label="Filtrar itens da lista"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "todos" | "pendentes" | "comprados")
          }
          className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
        >
          <option value="todos">Todos ({tabItems.length})</option>
          <option value="pendentes">
            Falta comprar ({tabItems.filter((i) => !i.purchased).length})
          </option>
          <option value="comprados">
            Comprados ({tabItems.filter((i) => i.purchased).length})
          </option>
        </select>
      </div>

      <form
        onSubmit={handleAddItem}
        className="space-y-3 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={
                activeTab === "apt"
                  ? "O que quero comprar para o apt..."
                  : "O que quero comprar para o setup..."
              }
              aria-label="Nome do item para comprar"
              className="w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
            />
            {errorMsg ? (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errorMsg}
              </p>
            ) : null}
          </div>

          <input
            type="number"
            min="0"
            step="0.01"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            placeholder="Valor (R$)"
            aria-label="Valor estimado do item"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <select
            aria-label="Prioridade do item"
            value={priority}
            onChange={(e) => setPriority(e.target.value as WishlistPriority)}
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
          >
            <option value="alta">Prioridade Alta</option>
            <option value="media">Prioridade Média</option>
            <option value="baixa">Prioridade Baixa</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Link do produto (opcional)"
            aria-label="Link do produto"
            className="min-w-[180px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observação (cor, medida, loja...)"
            aria-label="Observação do item"
            className="min-w-[180px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </div>
      </form>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-10 text-center">
          <ShoppingBag className="mx-auto h-7 w-7 text-[#9b9b97]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[#141923]">
            Nenhum item nesta lista ainda
          </p>
          <p className="mt-1 text-xs text-[#525a69]">
            Adicione acima os itens que deseja comprar para {activeTab === "apt" ? "o apartamento" : "o setup"}.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filteredItems.map((item) => {
            const pMeta = PRIORITY_META[item.priority];
            return (
              <li
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-4 ${
                  item.purchased ? "border-[#e4dfd4] bg-[#faf8f4]" : "border-[#e4dfd4] bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.purchased}
                    aria-label={`Marcar ${item.name} como ${
                      item.purchased ? "pendente" : "comprado"
                    }`}
                    onClick={() => handleTogglePurchased(item)}
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      item.purchased
                        ? "border-[#2455ff] bg-[#141923] text-white"
                        : "border-[#cfcfcb] bg-white hover:border-[#2455ff]"
                    }`}
                  >
                    {item.purchased ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          item.purchased ? "text-[#78808f] line-through" : "text-[#141923]"
                        }`}
                      >
                        {item.name}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${pMeta.className}`}
                      >
                        {pMeta.label}
                      </span>
                      {typeof item.price === "number" && item.price > 0 ? (
                        <span className="rounded-full border border-[#e4dfd4] bg-[#faf8f4] px-2 py-0.5 text-[11px] font-medium text-[#141923]">
                          {formatCurrencyBrl(item.price)}
                        </span>
                      ) : null}
                    </div>
                    {item.notes ? <p className="text-xs text-[#525a69]">{item.notes}</p> : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir link de ${item.name}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-1 text-xs text-[#141923] hover:bg-[#f1f1ef]"
                    >
                      <span>Ver</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Excluir ${item.name}`}
                    className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
