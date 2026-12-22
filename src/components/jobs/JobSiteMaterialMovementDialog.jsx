import { useEffect, useState } from "react";

import {
  normalizeDecimalInput,
  toApiDecimal,
  formatQuantity,
} from "../../utils/quantity-utils";
import { getApiErrorMessage } from "../../utils/api-errors";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TextField from "../ui/TextField";

const MOVEMENT_OPTIONS = [
  { value: "received", label: "Received at site" },
  { value: "used", label: "Used" },
  { value: "damaged", label: "Damaged / wasted" },
  { value: "returned", label: "Returned off-site" },
];

export default function JobSiteMaterialMovementDialog({
  open,
  material,
  onClose,
  onSubmit,
}) {
  const [movementType, setMovementType] = useState("received");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setMovementType("received");
    setQuantity("");
    setNote("");
    setError("");
  }, [material, open]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const normalizedQuantity = toApiDecimal(quantity);

    if (!normalizedQuantity || Number(normalizedQuantity) <= 0) {
      setError("Enter a quantity greater than zero.");
      return;
    }

    setSaving(true);

    try {
      await onSubmit({
        movement_type: movementType,
        quantity: normalizedQuantity,
        note: note.trim() || null,
      });
      onClose();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "The material movement could not be recorded.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      title="Record material movement"
      description={material?.material_name || "Update job-site material"}
      onClose={saving ? () => {} : onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Current remaining quantity</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatQuantity(
              material?.remaining_quantity,
              material?.unit,
            )}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="site-material-movement-type"
            className="block text-sm font-medium text-slate-700"
          >
            Movement type
          </label>
          <select
            id="site-material-movement-type"
            value={movementType}
            onChange={(event) => setMovementType(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            disabled={saving}
          >
            {MOVEMENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <TextField
          label={`Quantity${material?.unit ? ` (${material.unit})` : ""}`}
          type="text"
          inputMode="decimal"
          placeholder="Enter quantity"
          value={quantity}
          disabled={saving}
          onChange={(event) =>
            setQuantity(normalizeDecimalInput(event.target.value))
          }
          required
        />

        <div className="space-y-1.5">
          <label
            htmlFor="site-material-movement-note"
            className="block text-sm font-medium text-slate-700"
          >
            Note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="site-material-movement-note"
            rows={3}
            maxLength={2000}
            placeholder="Add a delivery reference or brief explanation..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={saving}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Record movement
          </Button>
        </div>
      </form>
    </Modal>
  );
}
