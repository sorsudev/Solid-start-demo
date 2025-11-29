export async function mockGraphQL(page, handlers = {}) {
  await page.route("**/apiquery", async (route, request) => {
    const body = request.postDataJSON?.() || {};
    const query = body.query || "";
    const variables = body.variables || {};

    const operationName = extractOperationName(query);

    if (operationName && handlers[operationName]) {
      const result = await handlers[operationName](variables);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(result),
      });
    }

    console.warn("⚠️ No se mockeó esta operación GraphQL:", operationName, query.slice(0, 60));
    return route.continue();
  });
}

function extractOperationName(query = "") {
  const match = query.match(/\b(query|mutation)\s+(\w+)/);
  if (match) return match[2];
  const fieldMatch = query.match(/\{\s*(\w+)/);
  return fieldMatch ? fieldMatch[1] : null;
}