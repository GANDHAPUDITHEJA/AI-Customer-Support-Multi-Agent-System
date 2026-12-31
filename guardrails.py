from pydantic import BaseModel
from agents import Agent, Runner, input_guardrail, GuardrailFunctionOutput,ModelBehaviorError
from config import model

class SupportCheck(BaseModel):
    is_support_question: bool
    reasoning: str

guardrail_checker = Agent(
    name="Support Checker",
    instructions="""
Determine whether the user's request is related to customer support.

Return ONLY valid JSON.

Example:

{
    "is_support_question": true,
    "reasoning": "The user is asking about an order."
}
""",
    output_type=SupportCheck,
    model=model,
)

@input_guardrail
async def support_only(ctx, agent, input):
    try:
        result = await Runner.run(guardrail_checker, input)
    except ModelBehaviorError:
        # Bad output from the checker: let the message through
        return GuardrailFunctionOutput(output_info={"reason": "check failed"}, tripwire_triggered=False)
    final = result.final_output_as(SupportCheck)
    return GuardrailFunctionOutput(
        output_info={"reason": final.reasoning},
        tripwire_triggered=not final.is_support_question,
    )
