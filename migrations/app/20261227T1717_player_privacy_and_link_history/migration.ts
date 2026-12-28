#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/18d547d384987e5dc23c6fcfb60c395d2aed51e487f9a099ed159fb9736ea51c/contract';
import endContract from '../../snapshots/18d547d384987e5dc23c6fcfb60c395d2aed51e487f9a099ed159fb9736ea51c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/53bea9264b83b45f71d314948ce767608f5258e1c4ddb7c47f1b7bd26305637f/contract';
import startContract from '../../snapshots/53bea9264b83b45f71d314948ce767608f5258e1c4ddb7c47f1b7bd26305637f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'user_player_link',
        constraint: 'user_player_link_organization_id_player_profile_id_key',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'user_player_link',
        constraint: 'user_player_link_organization_id_user_id_key',
      }),
      this.addColumn({
        schema: 'public',
        table: 'player_profile',
        column: col('privacy_settings', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_player_link',
        index: 'accepted_player_user_a66a4806',
        columns: ['organization_id', 'player_profile_id'],
        extras: { where: sql`status = 'accepted'`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_player_link',
        index: 'accepted_user_player_a26e3325',
        columns: ['organization_id', 'user_id'],
        extras: { where: sql`status = 'accepted'`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_player_link',
        index: 'user_player_link_organization_id_player_profile_id_idx_98b267b7',
        columns: ['organization_id', 'player_profile_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
