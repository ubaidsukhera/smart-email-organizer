// any file can call toast('Saved'); the Toast component listens for it
export const toast = message => window.dispatchEvent(new CustomEvent('toast', { detail: message }))
