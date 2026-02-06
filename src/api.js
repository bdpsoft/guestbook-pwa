export function sendToServer() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      navigator.onLine ? resolve() : reject();
    }, 800);
  });
}
