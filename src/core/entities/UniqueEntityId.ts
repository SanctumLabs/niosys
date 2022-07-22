import { nanoid } from "nanoid";
import Identifier from "./Identifier";

export default class UniqueEntityId extends Identifier<string> {
    constructor(id?: string) {
        super(id ? id: nanoid());
     }
}
