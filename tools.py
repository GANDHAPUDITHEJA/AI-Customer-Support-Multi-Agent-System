from agents import function_tool

ORDERS_DB = {
    "ORD-001":{"item":"Wireless Headphones","status":"Shipped","eta":"March 22"},
    "ORD-002":{"item":"Python Programming Book","status":"Delivered","eta":"March 18"},
    "ORD-003":{"item":"USB-C Cable","status":"Processing","eta":"March 25"},
}

@function_tool
def lookup_order(order_id:str)->str:
    order=ORDERS_DB.get(order_id.upper())
    if not order:
        return "Order not found."
    return f"Item: {order['item']}\nStatus: {order['status']}\nETA: {order['eta']}"

@function_tool
def process_refund(order_id:str, reason:str)->str:
    order=ORDERS_DB.get(order_id.upper())
    if not order:
        return "Order not found."
    return f"Refund initiated for {order_id}. Reason: {reason}"
