"use client";

import Barcode from "react-barcode";

export function OrderBarcode({ value }: { value: string }) {
  return (
    <Barcode
      value={value}
      format="CODE128"
      renderer="svg"
      height={46}
      width={1.5}
      margin={0}
      displayValue={false}
      background="#ffffff"
      lineColor="#000000"
    />
  );
}