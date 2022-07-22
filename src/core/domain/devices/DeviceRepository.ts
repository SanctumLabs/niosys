import Repository from "@core/adapters/Repository";
import { UserDevice } from "./entities";

export default interface DeviceRepository extends Repository<UserDevice> {
    findById(id: string): Promise<UserDevice>;
  
    findAllByType(type: string): Promise<UserDevice[]>;
  
    findByToken(token: string): Promise<UserDevice>;
  
    create(user: UserDevice): Promise<UserDevice>;
  
    updateInfo(user: UserDevice): Promise<UserDevice>;
  
    remove(user: UserDevice): Promise<void>;
}
