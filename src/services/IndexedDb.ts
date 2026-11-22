import type { CatechumenResponse } from "../data/catechumen/CatechumenResponse";

const DB_NAME = 'spc-offline';
const DB_VERSION = 1;

const STORE_VAULTS = 'vaults';

const STORE_CATECHUMENS = 'catechumens';
const STORE_PENDING_ATTENDANCES = "pendingAttendances";

export interface VaultLocal {
	ownerUserId: number;
	vaultId: string;
	createAt: string;
}

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req: IDBOpenDBRequest = indexedDB.open(DB_NAME, DB_VERSION);

		req.onupgradeneeded = () => {
			const db: IDBDatabase = req.result;

			if (!db.objectStoreNames.contains(STORE_CATECHUMENS)) {
				db.createObjectStore(STORE_CATECHUMENS, {
					keyPath: ['id']
				});
			}

			if (!db.objectStoreNames.contains(STORE_VAULTS)) {
				db.createObjectStore(STORE_VAULTS, {
					keyPath: 'ownerUserId'
				});
			}

			if (!db.objectStoreNames.contains(STORE_PENDING_ATTENDANCES)) {
				db.createObjectStore(STORE_PENDING_ATTENDANCES, {
					keyPath: "id",
				});
			}
		};

		req.onsuccess = () => resolve(req.result);
		req.onerror = () => {
			reject(req.error ?? new Error('Erro ao abrir IndexedDB.'));
		};
	})
}

export async function saveCatechumens(
	catechumens: CatechumenResponse[]
): Promise<void> {
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(
			STORE_CATECHUMENS,
			'readwrite'
		);

		const store = transaction.objectStore(STORE_CATECHUMENS);

		for (const catechumen of catechumens) {
			store.put(catechumen);
		}

		transaction.oncomplete = () => {
			db.close();
			resolve();
		};

		transaction.onerror = () => {
			db.close();
			reject(transaction.error ?? new Error('Erro ao salvar catequizandos.'));
		};

		transaction.onabort = () => {
			db.close();
			reject(transaction.error ?? new Error('Transação cancelada.'));
		}
	});
}

export async function savePendingAttendance(catechumen: CatechumenResponse): Promise<void> {
	const db = await openDb();
	
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_PENDING_ATTENDANCES, 'readwrite');

		const store = transaction.objectStore(STORE_PENDING_ATTENDANCES);

		store.put(catechumen);

		transaction.oncomplete = () => {
			db.close();
			resolve();
		};

		transaction.onerror = () => {
			db.close();
			reject(
        transaction.error ??
          new Error("Erro ao salvar presença local.")
      );
		};

		transaction.onabort = () => {
      db.close();
      reject(
        transaction.error ?? new Error("Transação cancelada.")
      );
    };
	});
}

export async function findAllCatechumens(): Promise<CatechumenResponse[]> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_CATECHUMENS,
      "readonly"
    );

    const store = transaction.objectStore(STORE_CATECHUMENS);
    const request = store.getAll();

    let catechumens: CatechumenResponse[] = [];

    request.onsuccess = () => {
      catechumens = request.result as CatechumenResponse[];
    };

    request.onerror = () => {
      reject(
        request.error ??
          new Error("Erro ao buscar catequizandos.")
      );
    };

    transaction.oncomplete = () => {
      db.close();
      resolve(catechumens);
    };

    transaction.onerror = () => {
      db.close();
      reject(
        transaction.error ??
          new Error("Erro ao consultar catequizandos.")
      );
    };
  });
}

export async function findAllPendingAttendances(): Promise<CatechumenResponse[]> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_PENDING_ATTENDANCES,
      "readonly"
    );

    const request = transaction
      .objectStore(STORE_PENDING_ATTENDANCES)
      .getAll();

    let catechumens: CatechumenResponse[] = [];

    request.onsuccess = () => {
      catechumens = request.result as CatechumenResponse[];
    };

    request.onerror = () => {
      reject(
        request.error ??
          new Error("Erro ao buscar presenças locais.")
      );
    };

    transaction.oncomplete = () => {
      db.close();
      resolve(catechumens);
    };
  });
}

export async function getOrCreateVault(
  catechistId: number
): Promise<VaultLocal> {
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_VAULTS, 'readwrite');
		const store = transaction.objectStore(STORE_VAULTS);

		let vault: VaultLocal | undefined;

		const req = store.get(catechistId);

		req.onsuccess = () => {
			const vaultExists = req.result as VaultLocal | undefined;

			if (vaultExists) {
				vault = vaultExists;
				return;
			}

			vault = {
				ownerUserId: catechistId,
				vaultId: crypto.randomUUID(),
				createAt: new Date().toISOString()
			};

			store.put(vault);
		};

		req.onerror = () => {
			reject(req.error ?? new Error('Erro ao obter o cofre local.'));
		}

		transaction.oncomplete = () => {
			db.close();
			

			if (!vault){
				reject(new Error('Não foi possível criar ou localizar o cofre.'));
				return;
			}

			resolve(vault);
		}

		transaction.onerror = () => {
			db.close();
			reject(transaction.error ?? new Error('Erro ao salvar o cofre local.'));
		}

		transaction.onabort = () => {
			db.close();
			reject(transaction.error ?? new Error('Transação de cofre cancelada.'));
		}
	});
}


export async function getOfflineVaultId(): Promise<string | null> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_VAULTS, "readonly");
    const store = transaction.objectStore(STORE_VAULTS);
    const request = store.getAll();

    let vaults: VaultLocal[] = [];

    request.onsuccess = () => {
      vaults = request.result as VaultLocal[];
    };

    request.onerror = () => {
      reject(
        request.error ?? new Error("Erro ao localizar o cofre local.")
      );
    };

    transaction.oncomplete = () => {
      db.close();

      if (vaults.length === 0) {
        resolve(null);
        return;
      }

      if (vaults.length > 1) {
        reject(
          new Error("Foi encontrado mais de um cofre neste navegador.")
        );
        return;
      }

      resolve(vaults[0].vaultId);
    };

    transaction.onerror = () => {
      db.close();

      reject(
        transaction.error ?? new Error("Erro ao consultar o cofre local.")
      );
    };

    transaction.onabort = () => {
      db.close();

      reject(
        transaction.error ?? new Error("Consulta ao cofre foi cancelada.")
      );
    };
  });
}