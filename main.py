import asyncio

from agents import Runner, set_tracing_disabled
from agents_setup import triage_agent

# Disable OpenAI tracing (recommended when using OpenRouter)
set_tracing_disabled(True)

async def main():
    while True:
        msg = input("Customer> ")

        if msg.lower() in {"exit", "quit"}:
            break

        result = await Runner.run(triage_agent, msg)
        

        print("Final Output:", result.final_output)
        print("Last Agent:", result.last_agent.name)

asyncio.run(main())