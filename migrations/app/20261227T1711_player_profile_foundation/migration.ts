#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/53bea9264b83b45f71d314948ce767608f5258e1c4ddb7c47f1b7bd26305637f/contract';
import endContract from '../../snapshots/53bea9264b83b45f71d314948ce767608f5258e1c4ddb7c47f1b7bd26305637f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a179d929784dd97689e26ca7532ae20e9dabede6abedb4d431fb599a909f22e9/contract';
import startContract from '../../snapshots/a179d929784dd97689e26ca7532ae20e9dabede6abedb4d431fb599a909f22e9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  rawSql,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'club',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('normalized_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['organization_id', 'id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'competitor',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('display_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('player_profile_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'business_competitor_kind_f126494f',
            sql`(kind = 'individual' AND player_profile_id IS NOT NULL) OR (kind = 'team' AND player_profile_id IS NULL)`,
          ),
          checkExpression('competitor_kind_check_98d3cb42', sql`"kind" IN ('individual', 'team')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'guardian_consent',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('granted_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('guardian_email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('guardian_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guardian_phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('player_profile_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('revoked_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'guardian_consent_status_check_233cb194',
            sql`"status" IN ('pending', 'granted', 'revoked')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'player_profile',
        columns: [
          col('biography', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('club_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('country_code', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date_of_birth', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('emergency_contact_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('emergency_contact_phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('first_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('gender', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('is_public', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('last_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('normalized_email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('photograph_path', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('playing_hand', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'player_profile_gender_check_980b96f3',
            sql`"gender" IN ('male', 'female', 'non_binary', 'undisclosed')`,
          ),
          checkExpression(
            'player_profile_playing_hand_check_971396ef',
            sql`"playing_hand" IN ('left', 'right')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'roster_member',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('player_profile_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('roster_revision_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'roster_revision_id', 'player_profile_id']),
          checkExpression('business_roster_member_position_4dfe36f4', sql`position > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'roster_revision',
        columns: [
          col('competitor_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('confirmed_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('version', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression('business_roster_revision_version_341aaa74', sql`version > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'user_player_link',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('player_profile_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reviewed_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'user_id', 'player_profile_id']),
          checkExpression(
            'user_player_link_status_check_c014b0cd',
            sql`"status" IN ('pending', 'accepted', 'rejected', 'revoked')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'club',
        constraint: 'club_organization_id_normalized_name_key',
        columns: ['organization_id', 'normalized_name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'competitor',
        constraint: 'competitor_organization_id_player_profile_id_key',
        columns: ['organization_id', 'player_profile_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'player_profile',
        constraint: 'player_profile_organization_id_normalized_email_key',
        columns: ['organization_id', 'normalized_email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'roster_member',
        constraint: 'roster_member_organization_id_roster_revision_id_position_key',
        columns: ['organization_id', 'roster_revision_id', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'roster_revision',
        constraint: 'roster_revision_organization_id_competitor_id_version_key',
        columns: ['organization_id', 'competitor_id', 'version'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'user_player_link',
        constraint: 'user_player_link_organization_id_player_profile_id_key',
        columns: ['organization_id', 'player_profile_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'user_player_link',
        constraint: 'user_player_link_organization_id_user_id_key',
        columns: ['organization_id', 'user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'club',
        index: 'club_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'competitor',
        index: 'competitor_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'guardian_consent',
        index: 'guardian_consent_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'guardian_consent',
        index: 'guardian_consent_organization_id_player_profile_id_idx_98b267b7',
        columns: ['organization_id', 'player_profile_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'guardian_consent',
        index: 'guardian_player_status_idx',
        columns: ['organization_id', 'player_profile_id', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'player_profile',
        index: 'player_name_idx',
        columns: ['organization_id', 'last_name', 'first_name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'player_profile',
        index: 'player_profile_organization_id_club_id_idx_651df98c',
        columns: ['organization_id', 'club_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'player_profile',
        index: 'player_profile_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'roster_member',
        index: 'roster_member_organization_id_player_profile_id_idx_98b267b7',
        columns: ['organization_id', 'player_profile_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'roster_member',
        index: 'roster_member_organization_id_roster_revision_id_idx_4f3b9f2c',
        columns: ['organization_id', 'roster_revision_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'roster_revision',
        index: 'roster_revision_organization_id_competitor_id_idx_07be5bd1',
        columns: ['organization_id', 'competitor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_player_link',
        index: 'user_player_link_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'club',
        foreignKey: {
          name: 'club_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'competitor',
        foreignKey: {
          name: 'competitor_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'competitor',
        foreignKey: {
          name: 'competitor_organization_id_player_profile_id_fkey',
          columns: ['organization_id', 'player_profile_id'],
          references: {
            schema: 'public',
            table: 'player_profile',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'guardian_consent',
        foreignKey: {
          name: 'guardian_consent_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'guardian_consent',
        foreignKey: {
          name: 'guardian_consent_organization_id_player_profile_id_fkey',
          columns: ['organization_id', 'player_profile_id'],
          references: {
            schema: 'public',
            table: 'player_profile',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'player_profile',
        foreignKey: {
          name: 'player_profile_organization_id_club_id_fkey',
          columns: ['organization_id', 'club_id'],
          references: { schema: 'public', table: 'club', columns: ['organization_id', 'id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'player_profile',
        foreignKey: {
          name: 'player_profile_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'roster_member',
        foreignKey: {
          name: 'roster_member_organization_id_player_profile_id_fkey',
          columns: ['organization_id', 'player_profile_id'],
          references: {
            schema: 'public',
            table: 'player_profile',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'roster_member',
        foreignKey: {
          name: 'roster_member_organization_id_roster_revision_id_fkey',
          columns: ['organization_id', 'roster_revision_id'],
          references: {
            schema: 'public',
            table: 'roster_revision',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'roster_revision',
        foreignKey: {
          name: 'roster_revision_organization_id_competitor_id_fkey',
          columns: ['organization_id', 'competitor_id'],
          references: { schema: 'public', table: 'competitor', columns: ['organization_id', 'id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_player_link',
        foreignKey: {
          name: 'user_player_link_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_player_link',
        foreignKey: {
          name: 'user_player_link_organization_id_player_profile_id_fkey',
          columns: ['organization_id', 'player_profile_id'],
          references: {
            schema: 'public',
            table: 'player_profile',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      rawSql({
        id: 'players.runtime_grants',
        label: 'Grant runtime access to player tables',
        operationClass: 'widening',
        target: { id: 'postgres' },
        precheck: [],
        execute: [{
          description: 'grant player table privileges',
          sql: `GRANT SELECT, INSERT, UPDATE, DELETE ON
            public.club,
            public.player_profile,
            public.user_player_link,
            public.guardian_consent,
            public.competitor,
            public.roster_revision,
            public.roster_member
            TO maria_tennis_runtime;`,
        }],
        postcheck: [{
          description: 'runtime role can access player profiles',
          sql: `SELECT has_table_privilege('maria_tennis_runtime', 'public.player_profile', 'SELECT')
            AND has_table_privilege('maria_tennis_runtime', 'public.player_profile', 'INSERT')
            AND has_table_privilege('maria_tennis_runtime', 'public.player_profile', 'UPDATE')
            AND has_table_privilege('maria_tennis_runtime', 'public.player_profile', 'DELETE') AS "result"`,
        }],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
