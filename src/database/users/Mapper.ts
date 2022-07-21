import Mapper from "@core/adapters/Mapper";
import { UserEmail, UserPhone } from "@core/domain/entities";
import { User } from "@core/domain/users/entities";
import Name from "@core/entities/Name";
import UniqueEntityId from "@core/entities/UniqueEntityId";
import logger from "@logger";
import { UserModel } from "./User.model";

export default class UserMapper implements Mapper<User> {
    public static toDomain(entity: UserModel): User | null {
        const { uid, firstname, middlename, lastname, email, phoneNumber, createdOn, updatedOn } = entity;

        const userOrError = User.create({
            name: {
                firstName: Name.create(firstname).getValue(),
                middleName: middlename ? Name.create(middlename).getValue(): null,
                lastName: Name.create(lastname).getValue(),
            },
            email: UserEmail.create(email).getValue(),
            phoneNumber: UserPhone.create(phoneNumber).getValue(),
            createdOn,
            updatedOn,
        }, new UniqueEntityId(uid));

        userOrError.isFailure ? logger.error(`Failed to map user entity to domain`, userOrError.error) : '';
        return userOrError.isSuccess ? userOrError.getValue() : null;
    }
}
