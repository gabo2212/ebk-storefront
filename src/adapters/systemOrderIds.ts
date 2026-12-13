import type { OrderIds } from "../application/ports";

export class SystemOrderIds implements OrderIds {
  private sequence = 1000;

  next(): string {
    this.sequence += 1;
    return `ORD-${this.sequence}`;
  }
}
