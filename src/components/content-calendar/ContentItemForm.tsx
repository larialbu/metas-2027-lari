"use client";

import { useState, type FormEvent } from "react";
import {
  CALENDAR_ITEM_TYPE_OPTIONS,
  CONTENT_PLATFORMS,
  CONTENT_STATUS_OPTIONS,
  type CalendarItemType,
  type ContentItem,
  type ContentItemInput,
  type ContentStatus,
} from "@/types/content-calendar";

interface ContentItemFormProps {
  initialDate: string;
  editingItem?: ContentItem | null;
  onSave: (input: ContentItemInput, existingId?: string) => void;
  onCancel: () => void;
}

/** Controlled form for creating or editing a scheduled content or agenda item. */
export function ContentItemForm({
  initialDate,
  editingItem,
  onSave,
  onCancel,
}: ContentItemFormProps) {
  const [itemType, setItemType] = useState<CalendarItemType>(
    editingItem?.type ?? "conteudo"
  );
  const [time, setTime] = useState(editingItem?.time ?? "");
  const [title, setTitle] = useState(editingItem?.title ?? "");
  const [date, setDate] = useState(editingItem?.date ?? initialDate);
  const [status, setStatus] = useState<ContentStatus>(editingItem?.status ?? "pendente");
  const [valueInput, setValueInput] = useState(
    typeof editingItem?.value === "number" ? String(editingItem.value) : ""
  );
  const [platforms, setPlatforms] = useState<string[]>(editingItem?.platforms ?? []);
  const [description, setDescription] = useState(editingItem?.description ?? "");
  const [supportingText, setSupportingText] = useState(editingItem?.supportingText ?? "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function togglePlatform(platform: string) {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setErrorMessage("Informe um título ou tema para o conteúdo.");
      return;
    }

    const trimmedValue = valueInput.trim().replace(",", ".");
    const parsedValue = trimmedValue === "" ? null : Number(trimmedValue);

    if (parsedValue !== null && (!Number.isFinite(parsedValue) || parsedValue < 0)) {
      setErrorMessage("Informe um valor numérico válido maior ou igual a zero.");
      return;
    }

    setErrorMessage(null);
    onSave(
      {
        type: itemType,
        time: time.trim(),
        title: title.trim(),
        date,
        status,
        value: itemType === "conteudo" ? parsedValue : null,
        platforms: itemType === "conteudo" ? platforms : [],
        description: description.trim(),
        supportingText,
      },
      editingItem?.id
    );
  }

  const isContent = itemType === "conteudo";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="content-type" className="block text-xs font-medium text-[#141923]">
            Tipo
          </label>
          <select
            id="content-type"
            name="type"
            value={itemType}
            onChange={(event) => setItemType(event.target.value as CalendarItemType)}
            className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] focus:border-[#2455ff] focus:outline-none"
          >
            {CALENDAR_ITEM_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="content-time" className="block text-xs font-medium text-[#141923]">
            Horário (opcional)
          </label>
          <input
            id="content-time"
            name="time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] focus:border-[#2455ff] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="content-title" className="block text-xs font-medium text-[#141923]">
          Título / Tema *
        </label>
        <input
          id="content-title"
          name="title"
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (errorMessage) setErrorMessage(null);
          }}
          placeholder={
            isContent
              ? "Ex.: Reels sobre rotina de estudos e IA"
              : "Ex.: Aula de natação, Academia, Evento GEG..."
          }
          autoFocus
          aria-invalid={Boolean(errorMessage)}
          className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
        />
        {errorMessage ? (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {errorMessage}
          </p>
        ) : null}
      </div>

      <div className={`grid grid-cols-1 gap-3 ${isContent ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <div>
          <label htmlFor="content-date" className="block text-xs font-medium text-[#141923]">
            Data
          </label>
          <input
            id="content-date"
            name="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] focus:border-[#2455ff] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="content-status" className="block text-xs font-medium text-[#141923]">
            Status
          </label>
          <select
            id="content-status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as ContentStatus)}
            className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] focus:border-[#2455ff] focus:outline-none"
          >
            {CONTENT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {isContent ? (
          <div>
            <label htmlFor="content-value" className="block text-xs font-medium text-[#141923]">
              Valor (R$)
            </label>
            <input
              id="content-value"
              name="value"
              type="number"
              min="0"
              step="0.01"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              placeholder="0,00"
              className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
            />
          </div>
        ) : null}
      </div>

      {isContent ? (
        <fieldset>
          <legend className="block text-xs font-medium text-[#141923]">
            Onde vai ser postado
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {CONTENT_PLATFORMS.map((platform) => {
              const isSelected = platforms.includes(platform);
              return (
                <label
                  key={platform}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                    isSelected
                      ? "border-[#2455ff] bg-[#141923] text-white"
                      : "border-[#e4dfd4] bg-[#faf8f4] text-[#141923] hover:bg-[#f1f1ef]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => togglePlatform(platform)}
                    className="sr-only"
                  />
                  <span>{platform}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <div>
        <label htmlFor="content-description" className="block text-xs font-medium text-[#141923]">
          Descrição
        </label>
        <textarea
          id="content-description"
          name="description"
          rows={2}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder={
            isContent
              ? "Objetivo do post, formato ou ideia central..."
              : "Local, detalhes ou observações..."
          }
          className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="content-supporting-text"
          className="block text-xs font-medium text-[#141923]"
        >
          {isContent
            ? "Textos de apoio (roteiro, legenda, links, hashtags)"
            : "Anotações de apoio / Links"}
        </label>
        <textarea
          id="content-supporting-text"
          name="supportingText"
          rows={3}
          value={supportingText}
          onChange={(event) => setSupportingText(event.target.value)}
          placeholder="Escreva aqui roteiro, tópicos, links ou observações..."
          className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#e4dfd4] pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-full bg-[#141923] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff]"
        >
          {editingItem ? "Salvar alterações" : "Adicionar conteúdo"}
        </button>
      </div>
    </form>
  );
}
