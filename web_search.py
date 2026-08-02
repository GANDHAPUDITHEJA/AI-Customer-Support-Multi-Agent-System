import os

from tavily import TavilyClient
from agents import function_tool

client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

@function_tool
def web_search(query: str) -> str:
    """
    Search the web for the given query.
    """

    result = client.search(
        query=query,
        search_depth="advanced",
        max_results=5,
    )

    if not result.get("results"):
        return "No search results found."

    output = []

    for item in result["results"]:
        output.append(
            f"""
Title: {item['title']}
URL: {item['url']}
Content: {item['content']}
"""
        )

    return "\n\n".join(output)