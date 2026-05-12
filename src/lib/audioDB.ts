export const openAudioDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("MantraMomentAudioDB", 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("audios")) {
        db.createObjectStore("audios", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveAudio = async (id: string, file: Blob): Promise<void> => {
  const db = await openAudioDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("audios", "readwrite");
    const store = transaction.objectStore("audios");
    const request = store.put({ id, file });
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const loadAudio = async (id: string): Promise<Blob | null> => {
  const db = await openAudioDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("audios", "readonly");
    const store = transaction.objectStore("audios");
    const request = store.get(id);
    request.onsuccess = () => {
      resolve(request.result ? request.result.file : null);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteAudio = async (id: string): Promise<void> => {
  const db = await openAudioDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("audios", "readwrite");
    const store = transaction.objectStore("audios");
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
