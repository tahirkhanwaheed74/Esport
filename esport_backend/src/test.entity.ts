import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('tests')
export class Test {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  message: string;


  @Column({ type: 'integer', default: 1 })
  status: number;


  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;



}
