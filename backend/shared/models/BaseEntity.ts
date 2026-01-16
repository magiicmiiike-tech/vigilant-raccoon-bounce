// Use require to avoid TypeScript resolution issues in test environment
// eslint-disable-next-line @typescript-eslint/no-var-requires
let TypeOrm: any;
try {
  TypeOrm = require('typeorm');
} catch (e) {
  // Fall back to auth-service node_modules (useful in monorepo test runs)
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    TypeOrm = require(require('path').join(__dirname, '..', '..', 'auth-service', 'node_modules', 'typeorm'));
  } catch (inner) {
    // rethrow original error for visibility
    throw e;
  }
}
const { PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, BaseEntity: TypeOrmBaseEntity } = TypeOrm;

export abstract class BaseEntity extends TypeOrmBaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt!: Date;
}
