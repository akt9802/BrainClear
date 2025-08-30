// Utility function to show toasts
export const showToast = (message, type = "info", duration = 3000) => {
  if (window.showToast) {
    return window.showToast(message, type, duration);
  }
  console.warn("Toast system not initialized");
};

export const showSuccess = (message, duration = 3000) => {
  return showToast(message, "success", duration);
};

export const showError = (message, duration = 5000) => {
  return showToast(message, "error", duration);
};

export const showWarning = (message, duration = 4000) => {
  return showToast(message, "warning", duration);
};

export const showInfo = (message, duration = 3000) => {
  return showToast(message, "info", duration);
};
