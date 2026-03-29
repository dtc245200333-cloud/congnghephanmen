const permissionsByRole = {
  "Quan ly": [
    "auth.access",
    "dashboard.view",
    "reports.view",
    "users.manage",
    "categories.manage",
    "suppliers.manage",
    "products.manage",
    "waste.manage",
    "inventory.import",
    "inventory.export",
    "transactions.view",
    "batches.view"
  ],
  "Nhan vien kho": [
    "auth.access",
    "dashboard.view",
    "inventory.import",
    "waste.manage",
    "transactions.view",
    "batches.view"
  ],
  "Nhan vien ban hang": [
    "auth.access",
    "dashboard.view",
    "reports.view",
    "users.manage",
    "categories.manage",
    "suppliers.manage",
    "products.manage",
    "waste.manage",
    "inventory.import",
    "inventory.export",
    "transactions.view",
    "batches.view"
  ]
};

function hasPermission(user, permission) {
  if (!user) {
    return false;
  }

  return (permissionsByRole[user.VaiTro] || []).includes(permission);
}

module.exports = {
  permissionsByRole,
  hasPermission
};
