from agents import function_tool

ORDERS_DB = {
    "ORD-001":{"item":"Wireless Headphones","status":"Shipped","eta":"March 22"},
    "ORD-002":{"item":"Python Programming Book","status":"Delivered","eta":"March 18"},
    "ORD-003":{"item":"USB-C Cable","status":"Processing","eta":"March 25"},
}

@function_tool
def lookup_order(order_id:str)->str:
    if not isinstance(order_id, str) or not order_id.strip():
        return "Please provide an order ID."
    normalized_order_id = order_id.strip().upper()
    order=ORDERS_DB.get(normalized_order_id)
    if not order:
        return "Order not found."
    return (
        f"Order ID: {normalized_order_id}\n"
        f"Item: {order['item']}\n"
        f"Status: {order['status']}\n"
        f"Estimated delivery: {order['eta']}"
    )

@function_tool
def process_refund(order_id:str, reason:str)->str:
    if not isinstance(order_id, str) or not order_id.strip():
        return "Please provide an order ID."
    normalized_order_id = order_id.strip().upper()
    order=ORDERS_DB.get(normalized_order_id)
    if not order:
        return "Order not found."
    return f"Refund initiated for {normalized_order_id}. Reason: {reason}"
