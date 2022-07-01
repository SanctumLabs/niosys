import { nanoid } from "nanoid";
import Identifier from "./Identifier";

export default class UniqueEntityId extends Identifier<string | number> {
    constructor(id?: string | number) {
        super(id ? id: nanoid());
     }
}
