import { careHandler } from "../../careHandler";
export const GET = (request: Request) => careHandler(request);
export { GET as POST, GET as PATCH, GET as DELETE };
