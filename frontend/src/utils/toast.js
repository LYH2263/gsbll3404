const recentMessages = new Set();
let listeners = [];

export const toastState = {
  toasts: [],
  subscribe(listener) {
    listeners.push(listener);
    return () => { listeners = listeners.filter(l => l !== listener); };
  },
  notify() {
    listeners.forEach(l => l([...this.toasts]));
  },
  add(message, type = 'info') {
    if (recentMessages.has(message)) return;
    recentMessages.add(message);
    setTimeout(() => recentMessages.delete(message), 2000);
    const id = Date.now() + Math.random();
    this.toasts.push({ id, message, type });
    this.notify();
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t.id !== id);
      this.notify();
    }, 3000);
  }
};

const toast = {
  success: (msg) => toastState.add(msg, 'success'),
  error: (msg) => toastState.add(msg, 'error'),
  warning: (msg) => toastState.add(msg, 'warning'),
  info: (msg) => toastState.add(msg, 'info'),
};

export default toast;
