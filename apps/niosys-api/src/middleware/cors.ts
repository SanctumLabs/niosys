import cors from 'cors';
import env from '@envConfig';

const { auth } = env;

export default cors({ origin: auth.corsUrl, optionsSuccessStatus: 200 });
