import { useEffect, useState } from "react";

import {
  normalizeDecimalInput,
  toApiDecimal,
} from "../../utils/quantity-utils";
import { getApiErrorMessage } from "../../utils/api-errors";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TextField from "../ui/TextField";

const EMPTY_FORM = {
  material_name: "",
  unit: "",
  quoted_quantity: "",
};

export default function JobMaterialDialog({
  open,
  material,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm(
      material
        ? {
            material_name: material.material_name || "",
            unit: material.unit || "",
            quoted_quantity: String(material.quoted_quantity ?? ""),
          }
        : EMPTY_FORM,
    );
    setError("");
  }, [material, open]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const quantity = toApiDecimal(form.quoted_quantity);

    if (!form.material_name.trim()) {
      setError("Enter a material name.");
      return;
    }

    if (!form.unit.trim()) {
      setError("Enter a unit of measurement.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Enter a quoted quantity greater than zero.");
      return;
    }

    setSaving(true);

    try {
      await onSubmit({
        material_name: form.material_name.trim(),
        unit: form.unit.trim(),
        quoted_quantity: quantity,
      });
      onClose();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "The material could not be saved.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      title={material ? "Edit job material" : "Add job material"}
      description="Record the material and the quantity estimated for this job."
      onClose={saving ? () => {} : onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <Alert variant="error">{error}</Alert>}

        <TextField
          label="Material name"
          placeholder="e.g. Cement"
          value={form.material_name}
          onChange={(event) =>
            updateField("material_name", event.target.value)
          }
          required
          maxLength={200}
          autoFocus
        />

        <TextField
          label="Unit"
          placeholder="e.g. bags, metres, litres"
          value={form.unit}
          onChange={(event) =>
            updateField("unit", event.target.value)
          }
          required
          maxLength={40}
        />

        <TextField
          label="Quoted quantity"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 50"
          value={form.quoted_quantity}
          onChange={(event) =>
            updateField(
              "quoted_quantity",
              normalizeDecimalInput(event.target.value),
            )
          }
          required
        />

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
            {material ? "Save changes" : "Add material"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
