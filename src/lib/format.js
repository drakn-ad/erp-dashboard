export function formatCurrency(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

export function todayISO() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  
  // يرجع تاريخ اليوم المظبوط حسب التوقيت المحلي لجهازك (مصر) بدون تحويل لـ UTC
  return `${year}-${month}-${day}`;
}