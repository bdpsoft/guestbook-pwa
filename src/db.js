const DB_NAME = "guestbookDB";
const DB_VERSION = 1;
let db;

export function openDB() {
  return new Promise(resolve => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = e => {
      db = e.target.result;
      const store = db.createObjectStore("messages", {
        keyPath: "id",
        autoIncrement: true
      });
      store.createIndex("status", "status");
    };

    req.onsuccess = e => {
      db = e.target.result;
      resolve();
    };
  });
}

export function addMessage(data) {
  const tx = db.transaction("messages", "readwrite");
  tx.objectStore("messages").add(data);
}

export function getPending() {
  return new Promise(resolve => {
    const tx = db.transaction("messages", "readonly");
    const req = tx.objectStore("messages")
      .index("status")
      .getAll("pending");
    req.onsuccess = () => resolve(req.result);
  });
}

export function getAll() {
  return new Promise(resolve => {
    const tx = db.transaction("messages", "readonly");
    const req = tx.objectStore("messages").getAll();
    req.onsuccess = () => resolve(req.result);
  });
}

export function update(id, data) {
  const tx = db.transaction("messages", "readwrite");
  const store = tx.objectStore("messages");
  store.get(id).onsuccess = e => {
    store.put({ ...e.target.result, ...data });
  };
}
