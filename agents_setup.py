from agents import Agent,WebSearchTool,ModelSettings
from agents.extensions.handoff_prompt import prompt_with_handoff_instructions
from config import model
from tools import lookup_order,process_refund
from guardrails import support_only
from web_search import web_search

order_agent=Agent(
    name="Order Agent",
        instructions=prompt_with_handoff_instructions("Handle order status queries. If no order ID is given, ask for it. You cannot create orders or list a customer's orders."),
    tools=[lookup_order],
    model=model,
)

refund_agent=Agent(
    name="Refund Agent",
    instructions=prompt_with_handoff_instructions("Handle refund requests."),
    tools=[process_refund],
    model=model,
)

from web_search import web_search

faq_agent = Agent(
    name="FAQ Agent",
    instructions="""
You are the FAQ specialist.

Always use the web_search tool before answering.
Use the search results to answer accurately.
If the search results don't contain the answer, say you couldn't find reliable information.
""",
    tools=[web_search],
    model=model,
)

triage_agent = Agent(
    name="Customer Support",
    instructions="""
You are a customer support triage agent.

Route the request to exactly one specialist.

Rules:

- If the user asks about order status, tracking, delivery date, shipment, or "Where is my order?" -> Order Agent.

- If the user asks for a refund, return, cancellation, damaged item, replacement, exchange, money back, or refund policy -> Refund Agent.

- If the user asks general company questions, shipping information, business hours, payment methods, warranty, account questions, FAQs, or general policies -> FAQ Agent.

Never answer the question yourself.
Always hand off to the appropriate specialist.
""",
    handoffs=[order_agent, refund_agent, faq_agent],
    input_guardrails=[support_only],
    model=model,
    model_settings=ModelSettings(tool_choice="required"),
)
