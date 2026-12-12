/* @ts-self-types="./offcut_calc.d.ts" */

/**
 * @param {string} op
 * @param {number} ak
 * @param {bigint} an
 * @param {bigint} ad
 * @param {number} bk
 * @param {bigint} bn
 * @param {bigint} bd
 * @returns {BigInt64Array}
 */
export function calculate(op, ak, an, ad, bk, bn, bd) {
	const char0 = op.codePointAt(0);
	_assertChar(char0);
	const ret = wasm.calculate(char0, ak, an, ad, bk, bn, bd);
	if (ret[3]) {
		throw takeFromExternrefTable0(ret[2]);
	}
	var v2 = getArrayI64FromWasm0(ret[0], ret[1]).slice();
	wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
	return v2;
}
function __wbg_get_imports() {
	const import0 = {
		__proto__: null,
		__wbg_Error_208446807d0d1e30: (arg0, arg1) => {
			const ret = Error(getStringFromWasm0(arg0, arg1));
			return ret;
		},
		__wbindgen_init_externref_table: () => {
			const table = wasm.__wbindgen_externrefs;
			table.set(0, undefined);
			table.set(1024, undefined);
			table.set(1025, null);
			table.set(1026, true);
			table.set(1027, false);
		},
	};
	return {
		__proto__: null,
		"./offcut_calc_bg.js": import0,
	};
}

function _assertChar(c) {
	if (typeof c === "number" && (c >= 0x110000 || (c >= 0xd800 && c < 0xe000)))
		throw new Error(`expected a valid Unicode scalar value, found ${c}`);
}

function getArrayI64FromWasm0(ptr, len) {
	ptr = ptr >>> 0;
	return getBigInt64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

let cachedBigInt64ArrayMemory0 = null;
function getBigInt64ArrayMemory0() {
	if (
		cachedBigInt64ArrayMemory0 === null ||
		cachedBigInt64ArrayMemory0.byteLength === 0
	) {
		cachedBigInt64ArrayMemory0 = new BigInt64Array(wasm.memory.buffer);
	}
	return cachedBigInt64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
	ptr = ptr >>> 0;
	return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
	if (
		cachedUint8ArrayMemory0 === null ||
		cachedUint8ArrayMemory0.byteLength === 0
	) {
		cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
	}
	return cachedUint8ArrayMemory0;
}

function takeFromExternrefTable0(idx) {
	const value = wasm.__wbindgen_externrefs.get(idx);
	wasm.__externref_table_dealloc(idx);
	return value;
}

let cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
	numBytesDecoded += bytes.length;
	if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
		cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
		cachedTextDecoder.decode();
		numBytesDecoded = bytes.length;
	}
	return cachedTextDecoder.decode(bytes);
}

let _wasmModule, _wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
	_wasmInstance = instance;
	wasm = instance.exports;
	_wasmModule = module;
	cachedBigInt64ArrayMemory0 = null;
	cachedUint8ArrayMemory0 = null;
	wasm.__wbindgen_start();
	return wasm;
}

async function __wbg_load(module, imports) {
	if (typeof Response === "function" && module instanceof Response) {
		if (!module.ok) {
			throw new Error(
				`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`,
			);
		}

		if (typeof WebAssembly.instantiateStreaming === "function") {
			try {
				return await WebAssembly.instantiateStreaming(module, imports);
			} catch (e) {
				const validResponse = expectedResponseType(module.type);

				if (
					validResponse &&
					module.headers.get("Content-Type") !== "application/wasm"
				) {
					console.warn(
						"`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",
						e,
					);
				} else {
					throw e;
				}
			}
		}

		const bytes = await module.arrayBuffer();
		return await WebAssembly.instantiate(bytes, imports);
	} else {
		const instance = await WebAssembly.instantiate(module, imports);

		if (instance instanceof WebAssembly.Instance) {
			return { instance, module };
		} else {
			return instance;
		}
	}

	function expectedResponseType(type) {
		switch (type) {
			case "basic":
			case "cors":
			case "default":
				return true;
		}
		return false;
	}
}

function initSync(module) {
	if (wasm !== undefined) return wasm;

	if (module !== undefined) {
		if (Object.getPrototypeOf(module) === Object.prototype) {
			({ module } = module);
		} else {
			console.warn(
				"using deprecated parameters for `initSync()`; pass a single object instead",
			);
		}
	}

	const imports = __wbg_get_imports();
	if (!(module instanceof WebAssembly.Module)) {
		module = new WebAssembly.Module(module);
	}
	const instance = new WebAssembly.Instance(module, imports);
	return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
	if (wasm !== undefined) return wasm;
	if (__wbg_init_promise === undefined) {
		__wbg_init_promise = __wbg_init_once(module_or_path);
		__wbg_init_promise.catch(() => {
			__wbg_init_promise = undefined;
		});
	}
	return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {
	if (module_or_path !== undefined) {
		if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
			({ module_or_path } = module_or_path);
		} else {
			console.warn(
				"using deprecated parameters for the initialization function; pass a single object instead",
			);
		}
	}

	if (module_or_path === undefined) {
		module_or_path = new URL("offcut_calc_bg.wasm", import.meta.url);
	}
	const imports = __wbg_get_imports();

	if (
		typeof module_or_path === "string" ||
		(typeof Request === "function" && module_or_path instanceof Request) ||
		(typeof URL === "function" && module_or_path instanceof URL)
	) {
		module_or_path = fetch(module_or_path);
	}

	const { instance, module } = await __wbg_load(await module_or_path, imports);

	return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
