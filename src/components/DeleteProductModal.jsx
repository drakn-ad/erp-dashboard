import React, { useEffect, useState } from "react";
import { Trash2, AlertTriangle, AlertCircle } from "lucide-react";
import Modal from "./ui/Modal.jsx";
import Button from "./ui/Button.jsx";
import { inventoryApi, getErrorMessage } from "../lib/api.js";

/**
 * Confirmation modal for deleting a product.
 *
 * Props:
 * - open: boolean, whether the modal is visible
 * - product: the product being deleted (needs at least id and name)
 * - onClose: called to dismiss the modal without deleting
 * - onProductDeleted: called with the deleted product's id after a successful
 *   DELETE, so the parent can remove it from local state immediately and close the modal
 */
export default function DeleteProductModal({ open, product, onClose, onProductDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Clear any stale error whenever a new product is targeted / the modal reopens.
  useEffect(() => {
    if (open) setError("");
  }, [open, product]);

  async function handleConfirm() {
    if (!product) return;
    setLoading(true);
    setError("");
    try {
      await inventoryApi.deleteProduct(product.id);
      onProductDeleted?.(product.id);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return; // don't allow dismissing mid-request
    setError("");
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Delete product">
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-lg bg-rose-50 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
          <p className="text-sm text-ink-800">
            Are you sure you want to delete{" "}
            <span className="font-semibold">{product?.name ?? "this product"}</span>
            {product?.id != null && (
              <span className="text-slate-500"> (#{product.id})</span>
            )}
            ? This action cannot be undone.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" icon={Trash2} loading={loading} onClick={handleConfirm}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
