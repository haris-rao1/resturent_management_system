"use client";

import { useEffect, useState } from "react";

const createChoice = () => ({ label: "", priceDelta: 0 });

const createGroup = () => ({
  name: "",
  type: "single",
  choices: [createChoice(), createChoice()],
});

const createEmptyForm = () => ({
  id: null,
  categoryId: "",
  name: "",
  description: "",
  unit: "plate",
  requireMeasurements: "No",
  price: "",
  halfPrice: "",
  fullPrice: "",
  status: "Active",
  options: [createGroup()],
});

const normalizeGroup = (group) => ({
  name: group?.name || "",
  type: group?.type || "single",
  choices: (group?.choices || [createChoice(), createChoice()]).map((choice) => ({
    label: choice?.label || "",
    priceDelta: choice?.priceDelta ?? 0,
  })),
});

const normalizeForm = (value) => ({
  ...createEmptyForm(),
  ...value,
  options: (value?.options?.length ? value.options : [createGroup()]).map(normalizeGroup),
});

export default function ProductEditor({
  initialValue,
  categories,
  submitLabel = "Save Product",
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => normalizeForm(initialValue));

  useEffect(() => {
    setForm(normalizeForm(initialValue));
  }, [initialValue]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const addGroup = () => {
    setForm((current) => ({ ...current, options: [...current.options, createGroup()] }));
  };

  const updateGroup = (groupIndex, field, value) => {
    setForm((current) => {
      const next = [...current.options];
      next[groupIndex] = { ...next[groupIndex], [field]: value };
      return { ...current, options: next };
    });
  };

  const removeGroup = (groupIndex) => {
    setForm((current) => ({
      ...current,
      options: current.options.filter((_, index) => index !== groupIndex),
    }));
  };

  const addChoice = (groupIndex) => {
    setForm((current) => {
      const next = [...current.options];
      next[groupIndex] = {
        ...next[groupIndex],
        choices: [...next[groupIndex].choices, createChoice()],
      };
      return { ...current, options: next };
    });
  };

  const updateChoice = (groupIndex, choiceIndex, field, value) => {
    setForm((current) => {
      const next = [...current.options];
      next[groupIndex] = {
        ...next[groupIndex],
        choices: next[groupIndex].choices.map((choice, index) =>
          index === choiceIndex ? { ...choice, [field]: value } : choice
        ),
      };
      return { ...current, options: next };
    });
  };

  const removeChoice = (groupIndex, choiceIndex) => {
    setForm((current) => {
      const next = [...current.options];
      next[groupIndex] = {
        ...next[groupIndex],
        choices: next[groupIndex].choices.filter((_, index) => index !== choiceIndex),
      };
      return { ...current, options: next };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const fullPrice = Number(form.fullPrice || form.price || 0);
    const halfPrice = Number(
      form.halfPrice || (fullPrice > 0 ? Math.max(Math.round(fullPrice / 2), 1) : 0)
    );

    onSubmit({
      ...form,
      price: fullPrice,
      halfPrice,
      fullPrice,
      options: form.options
        .filter((group) => group.name.trim())
        .map((group) => ({
          ...group,
          choices: group.choices.filter((choice) => choice.label.trim()),
        }))
        .filter((group) => group.choices.length > 0),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Category</label>
          <select
            value={form.categoryId}
            onChange={(event) => updateField("categoryId", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            required
          >
            <option value="">Choose category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Product name</label>
          <input
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            placeholder="Chicken Biryani"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-slate-200">Description</label>
          <textarea
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            className="min-h-[96px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            placeholder="Short menu note, ingredients or serving details"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Unit</label>
          <select
            value={form.unit}
            onChange={(event) => updateField("unit", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="plate">Plate</option>
            <option value="bowl">Bowl</option>
            <option value="piece">Piece</option>
            <option value="glass">Glass</option>
            <option value="cup">Cup</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Require measurements</label>
          <select
            value={form.requireMeasurements}
            onChange={(event) => updateField("requireMeasurements", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Half price</label>
          <input
            type="number"
            min="0"
            value={form.halfPrice}
            onChange={(event) => updateField("halfPrice", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            placeholder="120"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Full price</label>
          <input
            type="number"
            min="0"
            value={form.fullPrice}
            onChange={(event) => updateField("fullPrice", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            placeholder="220"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">Status</label>
          <select
            value={form.status}
            onChange={(event) => updateField("status", event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Option groups</h3>
            <p className="text-sm text-slate-400">Use these for add-ons, spice level, sauces or any restaurant modifiers.</p>
          </div>
          <button
            type="button"
            onClick={addGroup}
            className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100"
          >
            Add group
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {form.options.map((group, groupIndex) => (
            <div key={`${groupIndex}-${group.name}`} className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_160px_auto] md:items-end">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-200">Group name</label>
                  <input
                    value={group.name}
                    onChange={(event) => updateGroup(groupIndex, "name", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="Extras"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-200">Group type</label>
                  <select
                    value={group.type}
                    onChange={(event) => updateGroup(groupIndex, "type", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  >
                    <option value="single">Single</option>
                    <option value="multi">Multiple</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => removeGroup(groupIndex)}
                  className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-100"
                >
                  Remove
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {group.choices.map((choice, choiceIndex) => (
                  <div key={`${groupIndex}-${choiceIndex}`} className="grid gap-3 md:grid-cols-[1fr_160px_auto] md:items-end">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Choice</label>
                      <input
                        value={choice.label}
                        onChange={(event) => updateChoice(groupIndex, choiceIndex, "label", event.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                        placeholder="Cheese"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Price delta</label>
                      <input
                        type="number"
                        value={choice.priceDelta}
                        onChange={(event) => updateChoice(groupIndex, choiceIndex, "priceDelta", event.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                        placeholder="0"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => removeChoice(groupIndex, choiceIndex)}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addChoice(groupIndex)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
                >
                  Add choice
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}