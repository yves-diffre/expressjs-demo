import createDompurify from "dompurify";
import { JSDOM } from "jsdom";

export const dompurify = createDompurify(new JSDOM().window);
