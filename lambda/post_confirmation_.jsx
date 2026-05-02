import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
  const sub = event.request.userAttributes.sub;
  const email = event.request.userAttributes.email.toLowerCase();

  const getParams = {
    TableName: '4590_user_table',
    Key: { sub: sub }
  };

  try {
    const { Item } = await docClient.send(new GetCommand(getParams));

    if (Item) {
      console.log(`User ${sub} already exists in DynamoDB.`);
      return event;
    }

    const putParams = {
      TableName: '4590_user_table',
      Item: {
        sub: sub,
        email,
        signupDate: new Date().toISOString(),
        username: email.split("@")[0]
      },
    };
  
    await docClient.send(new PutCommand(putParams));
    console.log(`New user ${sub} added to DynamoDB.`);
    
    return event;
  } catch (error) {
    console.error("Error in DynamoDB user handling:", error);
    throw error;
  }
};
