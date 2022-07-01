import cors from 'cors';
import config from '@config';

export default cors({ origin: config.auth.corsUrl, optionsSuccessStatus: 200 });
