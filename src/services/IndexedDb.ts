import type { CatechistSummary } from "../data/catechist/CatechistSummary";
import type { StepName } from "../enums/StepName";

const DB_NAME = 'spc-offline';
const DB_VERSION = 1;
const STORE_CATECHUMENS = 'catechumens';

export interface CatechumenApi {
	id: number;
	fullName: string;
	step: StepName;
	catechists: CatechistSummary[];
}

export interface CatechumenLocal {
	id: number;
	vaultId: string;
	fullName: string;
	step: StepName;
	catechists: CatechistSummary[];
	updateAt: string;
}

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req: IDBOpenDBRequest = indexedDB.open(DB_NAME, DB_VERSION);

		req.onupgradeneeded = () => {
			const db: IDBDatabase = req.result;

			if (!db.objectStoreNames.contains(STORE_CATECHUMENS)) {
				const store = db.createObjectStore(STORE_CATECHUMENS, {
					keyPath: 'id'
				});

				store.createIndex('porVaultId', 'vaultId', { unique: false });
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
	catechumens: CatechumenApi[]
): Promise<void> {
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(
			STORE_CATECHUMENS,
			'readwrite'
		);

		const store = transaction.objectStore(STORE_CATECHUMENS);

		for (const catechumen of catechumens) {
			const register: CatechumenLocal = {
				id: catechumen.id,
				vaultId,
				fullName: catechumen.fullName,
				step: catechumen.step,
				catechists: catechumen.catechists,
				updateAt: new Date().toISOString()
			};

			store.put(register);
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

export async function findAllCatechumens(
	vaultId: string
): Promise<CatechumenLocal[]> {
	const db = await openDb();

	return new Promise((resolve, reject) => {
		const transaction = db.transaction(
			STORE_CATECHUMENS,
			'readonly'
		);

		const store = transaction.objectStore(STORE_CATECHUMENS);
		const index = store.index('porVaultId');
		const req = index.getAll(vaultId);

		req.onsuccess = () => {
			db.close();
			resolve(req.result as CatechumenLocal[]);
		};

		req.onerror = () => {
			db.close();
			reject(req.error ?? new Error('Erro ao buscar catequizandos.'));
		};
	});
}