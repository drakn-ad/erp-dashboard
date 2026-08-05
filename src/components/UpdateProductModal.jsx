import React, { useEffect, useState } from "react";
import { Save, AlertCircle } from "lucide-react";
import Modal from "./ui/Modal.jsx";
import Input from "./ui/Input.jsx";
import Button from "./ui/Button.jsx";
import { inventoryApi, getErrorMessage } from "../lib/api.js";

const EMPTY_FORM = {
  id: "",
  name: "",
  companyName: "",
  supplierName: "",
  price: "",
  costPrice: "",
  stockQuantity: "",
};

/**
 * Modal for editing an existing product.
 *
 * Props:
 * - open: boolean, whether the modal is visible
 * - product: the product object to edit (id, name, companyName, supplierName, price, costPrice, stockQuantity)
 * - onClose: called when the modal should close without saving
 * - onProductUpdated: called with the updated product after a successful PUT, so the
 *   parent can refresh its product list / table and close the modal
 */
export default function UpdateProductModal({ open, product, onClose, onProductUpdated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // Pre-fill the form whenever a new product is selected for editing.
  useEffect(() => {
    if (open && product) {
      setForm({
        id: product.id,
        name: product.name ?? "",
        companyName: product.companyName ?? "",
        supplierName: product.supplierName ?? "",
        price: product.price ?? "",
        costPrice: product.costPrice ?? "",
        stockQuantity: product.stockQuantity ?? "",
      });
      setErrors({});
      setFormError("");
    }
  }, [open, product]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Product name is required.";
    if (!form.companyName.trim()) e.companyName = "Company name is required.";
    if (!form.supplierName.trim()) e.supplierName = "Supplier name is required.";

    if (form.price === "" || Number.isNaN(Number(form.price)) || Number(form.price) <= 0) {
      e.price = "Price must be greater than 0.";
    }
    if (
      form.costPrice === "" ||
      Number.isNaN(Number(form.costPrice)) ||
      Number(form.costPrice) < 0
    ) {
      e.costPrice = "Cost price must be 0 or greater.";
    }
    if (
      form.stockQuantity === "" ||
      Number.isNaN(Number(form.stockQuantity)) ||
      Number(form.stockQuantity) < 0
    ) {
      e.stockQuantity = "Stock quantity must be 0 or greater.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setLoading(true);
    const payload = {
      id: Number(form.id),
      name: form.name.trim(),
      companyName: form.companyName.trim(),
      supplierName: form.supplierName.trim(),
      price: Number(form.price),
      costPrice: Number(form.costPrice),
      stockQuantity: Number(form.stockQuantity),
    };

    try {
      const updated = await inventoryApi.updateProduct(payload);
      onProductUpdated?.(updated ?? payload);
      handleClose();
    } catch (err) {
      // Surface backend validation/error messages directly on the form.
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError("");
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit product"
      description={product ? `Updating "${product.name}" (#${product.id})` : undefined}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Product name"
          name="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
          placeholder="e.g. Wireless Mouse"
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Company name"
            name="companyName"
            value={form.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            error={errors.companyName}
            placeholder="e.g. Logitech"
          />
          <Input
            label="Supplier name"
            name="supplierName"
            value={form.supplierName}
            onChange={(e) => update("supplierName", e.target.value)}
            error={errors.supplierName}
            placeholder="e.g. TechDistro"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Selling price"
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            error={errors.price}
            placeholder="0.00"
          />
          <Input
            label="Cost price"
            name="costPrice"
            type="number"
            step="0.01"
            min="0"
            value={form.costPrice}
            onChange={(e) => update("costPrice", e.target.value)}
            error={errors.costPrice}
            placeholder="0.00"
          />
        </div>
        <Input
          label="Stock quantity"
          name="stockQuantity"
          type="number"
          min="0"
          value={form.stockQuantity}
          onChange={(e) => update("stockQuantity", e.target.value)}
          error={errors.stockQuantity}
          placeholder="e.g. 100"
        />

        {formError && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={loading}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
