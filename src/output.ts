let _pretty = false;

export function setPretty(val: boolean) {
  _pretty = val;
}
export function isPretty(): boolean {
  return _pretty;
}

export function outputOk(data: any): void {
  console.log(JSON.stringify({ ok: true, data }, null, _pretty ? 2 : undefined));
}

export function outputError(error: string, details?: any): void {
  console.log(
    JSON.stringify(
      { ok: false, error, ...(details ? { details } : {}) },
      null,
      _pretty ? 2 : undefined
    )
  );
  process.exit(1);
}
