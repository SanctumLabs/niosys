import Mapper from "@core/adapters/Mapper";
import { UserDevice } from "@core/domain/devices/entities";
import UniqueEntityId from "@core/entities/UniqueEntityId";
import logger from "@logger";
import { DeviceModel } from "./Device.model";

export default class DeviceMapper implements Mapper<UserDevice> {
    public static toDomain(entity: DeviceModel): UserDevice {
        const { token, type, lastLoggedInAt, createdOn, updatedOn } = entity;

        const deviceOrError = UserDevice.create({
            token,
            type,
            lastLoggedInAt,
            createdOn,
            updatedOn,
        });

        deviceOrError.isFailure ? logger.error(`Failed to map device entity to domain`, deviceOrError.error) : '';
        if (deviceOrError.isSuccess) {
            return deviceOrError.getValue()
        }
        throw new Error('Failed to map device entity')
    }
}
