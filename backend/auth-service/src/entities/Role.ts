import { Entity, Column, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from '../../../shared/models/BaseEntity';
import { Permission } from './Permission';
import { Profile } from './Profile';

@Entity('roles')
export class Role extends BaseEntity {
  @Column()
  name!: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'uuid' })
  tenantId!: string;

  @ManyToMany(() => Permission)
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' }
  })
  permissions!: Permission[];

  @ManyToMany(() => Profile, (profile: Profile) => profile.roles)
  profiles!: Profile[];
}
