import { InversifyExpressServer } from 'inversify-express-utils';
import container from '@di/container';

export default new InversifyExpressServer(container);
