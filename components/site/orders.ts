import { supabase } from "@/lib/supabase";

export type OrderLine = { productId: string; quantity: number; unitPrice: number };

/* Column names match the live database. Price columns are only sent if the database asks for them. */
export async function sendOrder(shop: string, phone: string, address: string, lines: OrderLine[]) {
  const rows = lines.map((l) => ({
    shop_name: shop,
    shop_address: address,
    phone_number: phone,
    product_id: l.productId,
    quantity: l.quantity,
    payment_method: "COD",
    order_status: "Pending"
  }));
  const first = await supabase.from("orders").insert(rows);
  if (first.error?.code !== "23502") return first.error;
  const priced = rows.map((row, i) => ({
    ...row,
    unit_price: lines[i].unitPrice,
    total_amount: lines[i].unitPrice * lines[i].quantity
  }));
  return (await supabase.from("orders").insert(priced)).error;
}
