function formatDate(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("vi-VN").format(new Date(value));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function daysUntil(dateValue) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(dateValue);
  target.setHours(0, 0, 0, 0);

  const diff = target.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function expiryStatus(daysLeft) {
  if (daysLeft < 0) {
    return "Het han";
  }

  if (daysLeft <= 30) {
    return "Can han";
  }

  return "Con han";
}

module.exports = {
  formatDate,
  formatCurrency,
  daysUntil,
  expiryStatus
};
