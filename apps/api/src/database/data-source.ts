import 'dotenv/config';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from './typeorm.config';

/** Used by the TypeORM CLI (migration:generate / migration:run / seed). */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

export default new DataSource({
  ...buildDataSourceOptions(databaseUrl),
  migrations: [__dirname + '/migrations/*.{ts,js}'],
});
