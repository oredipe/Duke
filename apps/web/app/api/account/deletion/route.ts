import { careHandler } from "../../careHandler";
export const POST = (request: Request) => careHandler(request, true);
