import handler from '../server/src/vercelHandler.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default handler;
