import type { CatechumenResponse } from "../data/catechumen/CatechumenResponse";
import { decryptJson, encryptJson } from "./OfflineCrypto";

const DB_NAME = 'spc-offline';
const DB_VERSION = 8;

const STORE_VAULTS = 'vaults';

const STORE_CATECHUMENS_BY_VAULT = 'catechumensByVault';
const STORE_PENDING_ATTENDANCES_BY_VAULT = 'pendingAttendancesByVault';

export interface VaultLocal {
	ownerUserId: number;
	vaultId: string;
	createAt: string;
	ownerName?: string;
}

export interface EncryptedPendingAttendance {
  vaultId: string;
  id: number;
  salt: string;
  iv: string;
  cipherText: string;
  createdAt: string
}

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req: IDBOpenDBRequest = indexedDB.open(DB_NAME, DB_VERSION);

		req.onupgradeneeded = () => {
			const db: IDBDatabase = req.result;

			for (const oldStore of ['catechumens', 'pendingAttendances']) {
				if (db.objectStoreNames.contains(oldStore)) db.deleteObjectStore(oldStore);
			}

			for (const name of [STORE_CATECHUMENS_BY_VAULT, STORE_PENDING_ATTENDANCES_BY_VAULT]) {
				if (!db.objectStoreNames.contains(name)) {
					const store = db.createObjectStore(name, { keyPath: ['vaultId', 'id'] });
					store.createIndex('byVault', 'vaultId');
				}
			}

			if (!db.objectStoreNames.contains(STORE_VAULTS)) {
				db.createObjectStore(STORE_VAULTS, {
					keyPath: 'ownerUserId'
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
	vaultId: string,
	catechumens: CatechumenResponse[]
): Promise<void> {
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(
			STORE_CATECHUMENS_BY_VAULT,
			'readwrite'
		);

		const store = transaction.objectStore(STORE_CATECHUMENS_BY_VAULT);

		for (const catechumen of catechumens) {
			store.put({ ...catechumen, vaultId });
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

export async function savePendingAttendances(
  vaultId: string,
  catechumens: CatechumenResponse[],
  pin: string
): Promise<void> {
	const records: EncryptedPendingAttendance[] = await Promise.all(
		catechumens.map(async catechumen => ({
			vaultId,
			id: catechumen.id,
			...await encryptJson(catechumen, pin),
			createdAt: new Date().toISOString()
		}))
	);
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_PENDING_ATTENDANCES_BY_VAULT, 'readwrite');
		const store = transaction.objectStore(STORE_PENDING_ATTENDANCES_BY_VAULT);
		const keys = store.index('byVault').getAllKeys(vaultId);
		keys.onsuccess = () => {
			for (const key of keys.result) store.delete(key);
			for (const record of records) store.put(record);
		};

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

export async function hasPendingAttendances(
  vaultId: string
): Promise<boolean> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_PENDING_ATTENDANCES_BY_VAULT,
      'readonly'
    );

    const request = transaction
      .objectStore(STORE_PENDING_ATTENDANCES_BY_VAULT)
      .index('byVault')
      .count(vaultId);

    let count = 0;

    request.onsuccess = () => {
      count = request.result;
    };

    transaction.oncomplete = () => {
      db.close();
      resolve(count > 0);
    };

    transaction.onerror = () => {
      db.close();
      reject(
        transaction.error ??
          new Error('Erro ao verificar presenças pendentes.')
      );
    };

    transaction.onabort = () => {
      db.close();
      reject(
        transaction.error ??
          new Error('Consulta de presenças pendentes cancelada.')
      );
    };
  });
}

export async function findAllCatechumens(vaultId: string): Promise<CatechumenResponse[]> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_CATECHUMENS_BY_VAULT,
      "readonly"
    );

    const store = transaction.objectStore(STORE_CATECHUMENS_BY_VAULT);
    const request = store.index('byVault').getAll(vaultId);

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

export async function findAllPendingAttendances(
  vaultId: string,
  pin: string
): Promise<CatechumenResponse[]> {
  const db = await openDb();

  const records = await new Promise<EncryptedPendingAttendance[]>(
    (resolve, reject) => {
      const transaction = db.transaction(
        STORE_PENDING_ATTENDANCES_BY_VAULT,
        'readonly'
      );

      const request = transaction
        .objectStore(STORE_PENDING_ATTENDANCES_BY_VAULT)
        .index('byVault')
        .getAll(vaultId);

      let result: EncryptedPendingAttendance[] = [];

      request.onsuccess = () => {
        result = request.result as EncryptedPendingAttendance[];
      };

      transaction.oncomplete = () => {
        db.close();
        resolve(result);
      };

      transaction.onerror = () => {
        db.close();
        reject(
          transaction.error ??
            new Error('Erro ao buscar presenças locais.')
        );
      };

      transaction.onabort = () => {
        db.close();
        reject(
          transaction.error ??
            new Error('Consulta de presenças cancelada.')
        );
      };
    }
  );

  return Promise.all(
    records.map((record) =>
      decryptJson<CatechumenResponse>(
        {
          salt: record.salt,
          iv: record.iv,
          cipherText: record.cipherText
        },
        pin
      )
    )
  );
}

export async function removePendingAttendances(vaultId: string, ids: number[]): Promise<void> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_PENDING_ATTENDANCES_BY_VAULT, 'readwrite');
    const store = transaction.objectStore(STORE_PENDING_ATTENDANCES_BY_VAULT);

    ids.forEach(id => store.delete([vaultId, id]));

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error('Erro ao remover presenças sincronizadas.'));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error('Remoção das presenças cancelada.'));
    };
  });
}

export async function getOrCreateVault(
  catechistId: number,
  ownerName?: string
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
				vault = ownerName ? { ...vaultExists, ownerName } : vaultExists;
				if (ownerName) store.put(vault);
				return;
			}

			vault = {
				ownerUserId: catechistId,
				vaultId: crypto.randomUUID(),
				createAt: new Date().toISOString(),
				ownerName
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

export async function findAllVaults(): Promise<VaultLocal[]> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_VAULTS, 'readonly');

    const request = transaction.objectStore(STORE_VAULTS).getAll();

    let vaults: VaultLocal[] = [];

    request.onsuccess = () => {
      vaults = request.result as VaultLocal[];
    };

    transaction.oncomplete = () => {
      db.close(); resolve(vaults);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error('Erro ao buscar perfis locais.'));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error('Consulta de perfis cancelada.'));
    };
  });
}

export async function findVaultByCatechistId(catechistId: number): Promise<VaultLocal | null> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_VAULTS, 'readonly');

    const request = transaction.objectStore(STORE_VAULTS).get(catechistId);

    let vault: VaultLocal | null = null;

    request.onsuccess = () => {
      vault = (request.result as VaultLocal | undefined) ?? null;
    };

    transaction.oncomplete = () => {
      db.close(); resolve(vault);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error('Erro ao buscar perfil local.'));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error('Consulta de perfil cancelada.'));
    };
  });
}

export async function removeOtherVaultsWithoutPendingAttendances(catechistId: number): Promise<VaultLocal[]> {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [STORE_VAULTS, STORE_CATECHUMENS_BY_VAULT, STORE_PENDING_ATTENDANCES_BY_VAULT],
      'readwrite'
    );

    const vaultStore = transaction.objectStore(STORE_VAULTS);
    const catechumenIndex = transaction.objectStore(STORE_CATECHUMENS_BY_VAULT).index('byVault');
    const attendanceIndex = transaction.objectStore(STORE_PENDING_ATTENDANCES_BY_VAULT).index('byVault');
    const vaultsWithPending: VaultLocal[] = [];

    vaultStore.getAll().onsuccess = event => {
      const vaults = (event.target as IDBRequest<VaultLocal[]>).result;

      for (const vault of vaults) {
        if (vault.ownerUserId === catechistId) continue;

        attendanceIndex.count(vault.vaultId).onsuccess = countEvent => {
          const pendingCount = (countEvent.target as IDBRequest<number>).result;
          if (pendingCount > 0) {
            vaultsWithPending.push(vault);
            return;
          }

          catechumenIndex.openKeyCursor(vault.vaultId).onsuccess = cursorEvent => {
            const cursor = (cursorEvent.target as IDBRequest<IDBCursor | null>).result;
            if (cursor) {
              transaction.objectStore(STORE_CATECHUMENS_BY_VAULT).delete(cursor.primaryKey);
              cursor.continue();
            }
          };
          
          vaultStore.delete(vault.ownerUserId);
        };
      }
    };

    transaction.oncomplete = () => { 
      db.close();
      resolve(vaultsWithPending);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error('Erro ao atualizar perfis locais.'));
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error ?? new Error('Atualização dos perfis cancelada.'));
    };
  });
}
