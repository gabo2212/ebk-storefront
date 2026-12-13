export class AdapterNotReady extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AdapterNotReady";
    this.code = code;
  }
}
