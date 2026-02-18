"use server";

const DATABRICKS_HOST = process.env.DATABRICKS_HOST;
const DATABRICKS_TOKEN = process.env.DATABRICKS_TOKEN;
const DATABRICKS_GENIE_SPACE_ID = process.env.DATABRICKS_GENIE_SPACE_ID;
const DATABRICKS_WAREHOUSE_ID = process.env.DATABRICKS_WAREHOUSE_ID;
const DATABRICKS_CATALOG = process.env.DATABRICKS_CATALOG;
const DATABRICKS_SCHEMA = process.env.DATABRICKS_SCHEMA;

let conversationId: string;

type Attachment = {
  query?: {
    query: string;
    description: string;
    statement_id: string;
    query_result_metadata: {
      row_count: number;
    };
  };
  suggested_questions?: {
    questions: string[];
  };
  text?: {
    content: string;
  };
  attachment_id?: string;
};

export async function callQueryAPI(message: string) {
  let messageId: string;
  if (!conversationId) {
    const resposnse = await fetch(
      `${DATABRICKS_HOST}genie/spaces/${DATABRICKS_GENIE_SPACE_ID}/start-conversation`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${DATABRICKS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: message }),
      },
    );

    const body = await resposnse.json();
    conversationId = body.conversation_id;
    messageId = body.message_id;
  } else {
    const response = await fetch(
      `${DATABRICKS_HOST}genie/spaces/${DATABRICKS_GENIE_SPACE_ID}/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${DATABRICKS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: message }),
      },
    );

    const body = await response.json();
    messageId = body.message_id;
  }

  let body;
  let status = "PENDING";

  while (status != "COMPLETED") {
    const resposnse = await fetch(
      `${DATABRICKS_HOST}genie/spaces/${DATABRICKS_GENIE_SPACE_ID}/conversations/${conversationId}/messages/${messageId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${DATABRICKS_TOKEN}`,
          "Content-Type": "application/json",
        },
      },
    );

    body = await resposnse.json();
    status = body.status;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  const attachments: Attachment[] = body.attachments || [];
  const content = attachments
    .filter((att: Attachment) => att.text?.content)
    .map((att: Attachment) => att.text!.content)
    .join("\n");
  const suggestedQuestions = attachments
    .filter((att: Attachment) => att.suggested_questions?.questions)
    .flatMap((att: Attachment) => att.suggested_questions!.questions);
  const query = attachments
    .filter((att: Attachment) => att.query?.query)
    .map((att: Attachment) => att.query!.query)
    .join("\n");

  return { content, suggestedQuestions, query, conversationId };
}

export async function executeSQL(sql: string) {
  const URL = `${DATABRICKS_HOST}sql/statements`;
  const response = await fetch(URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${DATABRICKS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      warehouse_id: DATABRICKS_WAREHOUSE_ID,
      catalog: DATABRICKS_CATALOG,
      schema: DATABRICKS_SCHEMA,
      statement: sql,
      wait_timeout: "10s",
      disposition: "INLINE",
      format: "JSON_ARRAY",
    }),
  });
  const result = await response.json();
  return { result, query: sql };
}

export async function getConnectedDatabases() {
  const URL = `${DATABRICKS_HOST}unity-catalog/schemas`;
  const response = await fetch(
    `${URL}?${new URLSearchParams({ catalog_name: DATABRICKS_CATALOG! })}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${DATABRICKS_TOKEN}`,
        "Content-Type": "application/json",
      },
    },
  );
  const body = await response.json();
  return body;
}
