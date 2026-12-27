#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/63ec50794e70e95ace38d02d15f12f52f197d9fc3d4031153d2c7c28996aac29/contract';
import endContract from '../../snapshots/63ec50794e70e95ace38d02d15f12f52f197d9fc3d4031153d2c7c28996aac29/contract.json' with { type: 'json' };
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'app_user',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email_verified_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('first_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('last_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('normalized_email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password_hash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'audit_log',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('actor_user_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('after_data', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('before_data', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('correlation_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('resource_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('resource_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['organization_id', 'id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'auth_account',
        columns: [
          col('access_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('provider_account_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('refresh_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('scope', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('session_state', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('token_type', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'auth_session',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('session_token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'event',
        columns: [
          col('category_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('draw_format', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('event_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('maximum_entries', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('minimum_entries', 'int4', {
            notNull: true,
            default: lit(2),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('publication_status', 'text', {
            notNull: true,
            default: lit('private'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tournament_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'event_draw_format_check_45af5db3',
            sql`"draw_format" IN ('round_robin', 'single_elimination')`,
          ),
          checkExpression(
            'event_event_type_check_f1527c91',
            sql`"event_type" IN ('singles', 'doubles', 'mixed_doubles')`,
          ),
          checkExpression(
            'event_publication_status_check_7877c0ea',
            sql`"publication_status" IN ('private', 'organization', 'participants', 'public')`,
          ),
          checkExpression(
            'event_status_check_ed3ad933',
            sql`"status" IN ('draft', 'registration', 'draw_ready', 'in_progress', 'completed', 'cancelled')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'event_category',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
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
        table: 'event_rule_binding',
        columns: [
          col('binding_kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('bound_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('event_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('rule_revision_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'event_id', 'binding_kind']),
          checkExpression(
            'event_rule_binding_binding_kind_check_88a0f898',
            sql`"binding_kind" IN ('scoring', 'standings', 'ranking', 'eligibility', 'seeding', 'scheduling')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'event_stage',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('event_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('sequence', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stage_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'event_stage_stage_type_check_6c0299cb',
            sql`"stage_type" IN ('round_robin', 'knockout')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'idempotency_record',
        columns: [
          col('actor_user_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('command_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('response', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('processing'),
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
            'idempotency_record_status_check_ebafb616',
            sql`"status" IN ('processing', 'completed', 'failed')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inbox_receipt',
        columns: [
          col('consumer', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('event_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('received_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['organization_id', 'id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'membership_role',
        columns: [
          col('assigned_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('membership_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['organization_id', 'membership_id', 'role_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'organization',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('currency', 'text', {
            notNull: true,
            default: lit('UGX'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('timezone', 'text', {
            notNull: true,
            default: lit('Africa/Kampala'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'organization_membership',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('joined_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('invited'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'organization_membership_status_check_eef52185',
            sql`"status" IN ('invited', 'active', 'suspended', 'revoked')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'organization_setting',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('value', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
        ],
        constraints: [primaryKey(['organization_id', 'id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'outbox_event',
        columns: [
          col('aggregate_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('aggregate_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('aggregate_version', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('available_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('event_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('last_error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('payload', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('processed_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'outbox_event_status_check_42401b31',
            sql`"status" IN ('pending', 'processing', 'processed', 'failed')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'password_reset_token',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('token_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('used_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'permission',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'role',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_system', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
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
        table: 'role_permission',
        columns: [
          col('granted_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('permission_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['organization_id', 'role_id', 'permission_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'rule_revision',
        columns: [
          col('configuration', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('published_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('rule_set_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('schema_version', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('version', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['organization_id', 'id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'rule_set',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'rule_set_kind_check_e39786d5',
            sql`"kind" IN ('scoring', 'standings', 'ranking', 'eligibility', 'seeding', 'scheduling')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'tournament',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('currency', 'text', {
            notNull: true,
            default: lit('UGX'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('default_match_minutes', 'int4', {
            notNull: true,
            default: lit(90),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('default_rest_minutes', 'int4', {
            notNull: true,
            default: lit(30),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('end_date', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('entry_closes_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('entry_opens_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('max_matches_per_day', 'int4', {
            notNull: true,
            default: lit(3),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('publication_status', 'text', {
            notNull: true,
            default: lit('private'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('published_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('start_date', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('timezone', 'text', {
            notNull: true,
            default: lit('Africa/Kampala'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('venue_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['organization_id', 'id']),
          checkExpression(
            'tournament_publication_status_check_7877c0ea',
            sql`"publication_status" IN ('private', 'organization', 'participants', 'public')`,
          ),
          checkExpression(
            'tournament_status_check_25b9c65b',
            sql`"status" IN ('draft', 'entries_open', 'entries_closed', 'draw_preparation', 'ready_to_publish', 'in_progress', 'completed', 'cancelled', 'archived')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'verification_token',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('identifier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('token_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['identifier', 'token_hash'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'app_user',
        constraint: 'app_user_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'app_user',
        constraint: 'app_user_normalized_email_key',
        columns: ['normalized_email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'auth_account',
        constraint: 'auth_account_provider_provider_account_id_key',
        columns: ['provider', 'provider_account_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'auth_session',
        constraint: 'auth_session_session_token_key',
        columns: ['session_token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'event',
        constraint: 'event_organization_id_tournament_id_slug_key',
        columns: ['organization_id', 'tournament_id', 'slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'event_category',
        constraint: 'event_category_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'event_stage',
        constraint: 'event_stage_organization_id_event_id_sequence_key',
        columns: ['organization_id', 'event_id', 'sequence'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'idempotency_record',
        constraint: 'idempotency_record_organization_id_command_type_key_key',
        columns: ['organization_id', 'command_type', 'key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inbox_receipt',
        constraint: 'inbox_receipt_organization_id_consumer_event_id_key',
        columns: ['organization_id', 'consumer', 'event_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'organization',
        constraint: 'organization_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'organization_membership',
        constraint: 'organization_membership_organization_id_user_id_key',
        columns: ['organization_id', 'user_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'organization_setting',
        constraint: 'organization_setting_organization_id_key_key',
        columns: ['organization_id', 'key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'outbox_event',
        constraint: 'outbox_event_organization_id_aggregate_type_aggregate_id_aggreg',
        columns: [
          'organization_id',
          'aggregate_type',
          'aggregate_id',
          'aggregate_version',
          'event_type',
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'password_reset_token',
        constraint: 'password_reset_token_token_hash_key',
        columns: ['token_hash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'permission',
        constraint: 'permission_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'role',
        constraint: 'role_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'rule_revision',
        constraint: 'rule_revision_organization_id_rule_set_id_version_key',
        columns: ['organization_id', 'rule_set_id', 'version'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'rule_set',
        constraint: 'rule_set_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'tournament',
        constraint: 'tournament_organization_id_slug_key',
        columns: ['organization_id', 'slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_log',
        index: 'audit_log_actor_user_id_idx_c46ca325',
        columns: ['actor_user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_log',
        index: 'audit_log_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_log',
        index: 'audit_resource_idx',
        columns: ['organization_id', 'resource_type', 'resource_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_account',
        index: 'auth_account_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auth_session',
        index: 'auth_session_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event',
        index: 'event_organization_id_category_id_idx_b3964fb6',
        columns: ['organization_id', 'category_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event',
        index: 'event_organization_id_tournament_id_idx_56e28191',
        columns: ['organization_id', 'tournament_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event',
        index: 'event_organization_id_tournament_id_status_idx_040cd800',
        columns: ['organization_id', 'tournament_id', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_category',
        index: 'event_category_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_rule_binding',
        index: 'event_rule_binding_organization_id_event_id_idx_b2afcee1',
        columns: ['organization_id', 'event_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_rule_binding',
        index: 'event_rule_binding_organization_id_rule_revision_id_id_b2d1f664',
        columns: ['organization_id', 'rule_revision_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_stage',
        index: 'event_stage_organization_id_event_id_idx_b2afcee1',
        columns: ['organization_id', 'event_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_record',
        index: 'idempotency_record_actor_user_id_idx_c46ca325',
        columns: ['actor_user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_record',
        index: 'idempotency_record_expires_at_idx_35365ada',
        columns: ['expires_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_record',
        index: 'idempotency_record_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inbox_receipt',
        index: 'inbox_receipt_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'membership_role',
        index: 'membership_role_organization_id_membership_id_idx_9bf738d3',
        columns: ['organization_id', 'membership_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'membership_role',
        index: 'membership_role_organization_id_role_id_idx_41a463f8',
        columns: ['organization_id', 'role_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'organization_membership',
        index: 'organization_membership_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'organization_membership',
        index: 'organization_membership_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'organization_setting',
        index: 'organization_setting_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'outbox_event',
        index: 'outbox_event_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'outbox_event',
        index: 'outbox_event_status_available_at_idx_0fb7f45e',
        columns: ['status', 'available_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'password_reset_token',
        index: 'password_reset_token_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'role',
        index: 'role_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'role_permission',
        index: 'role_permission_organization_id_role_id_idx_41a463f8',
        columns: ['organization_id', 'role_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'role_permission',
        index: 'role_permission_permission_id_idx_909cec36',
        columns: ['permission_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'rule_revision',
        index: 'rule_revision_organization_id_rule_set_id_idx_ea683b6a',
        columns: ['organization_id', 'rule_set_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'rule_set',
        index: 'rule_set_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'tournament',
        index: 'tournament_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'tournament',
        index: 'tournament_organization_id_status_start_date_idx_e66d38ce',
        columns: ['organization_id', 'status', 'start_date'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_log',
        foreignKey: {
          name: 'audit_log_actor_user_id_fkey',
          columns: ['actor_user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_log',
        foreignKey: {
          name: 'audit_log_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'auth_account',
        foreignKey: {
          name: 'auth_account_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'auth_session',
        foreignKey: {
          name: 'auth_session_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event',
        foreignKey: {
          name: 'event_organization_id_category_id_fkey',
          columns: ['organization_id', 'category_id'],
          references: {
            schema: 'public',
            table: 'event_category',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event',
        foreignKey: {
          name: 'event_organization_id_tournament_id_fkey',
          columns: ['organization_id', 'tournament_id'],
          references: { schema: 'public', table: 'tournament', columns: ['organization_id', 'id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_category',
        foreignKey: {
          name: 'event_category_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_rule_binding',
        foreignKey: {
          name: 'event_rule_binding_organization_id_event_id_fkey',
          columns: ['organization_id', 'event_id'],
          references: { schema: 'public', table: 'event', columns: ['organization_id', 'id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_rule_binding',
        foreignKey: {
          name: 'event_rule_binding_organization_id_rule_revision_id_fkey',
          columns: ['organization_id', 'rule_revision_id'],
          references: {
            schema: 'public',
            table: 'rule_revision',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_stage',
        foreignKey: {
          name: 'event_stage_organization_id_event_id_fkey',
          columns: ['organization_id', 'event_id'],
          references: { schema: 'public', table: 'event', columns: ['organization_id', 'id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'idempotency_record',
        foreignKey: {
          name: 'idempotency_record_actor_user_id_fkey',
          columns: ['actor_user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'idempotency_record',
        foreignKey: {
          name: 'idempotency_record_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inbox_receipt',
        foreignKey: {
          name: 'inbox_receipt_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'membership_role',
        foreignKey: {
          name: 'membership_role_organization_id_membership_id_fkey',
          columns: ['organization_id', 'membership_id'],
          references: {
            schema: 'public',
            table: 'organization_membership',
            columns: ['organization_id', 'id'],
          },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'membership_role',
        foreignKey: {
          name: 'membership_role_organization_id_role_id_fkey',
          columns: ['organization_id', 'role_id'],
          references: { schema: 'public', table: 'role', columns: ['organization_id', 'id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'organization_membership',
        foreignKey: {
          name: 'organization_membership_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'organization_membership',
        foreignKey: {
          name: 'organization_membership_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'organization_setting',
        foreignKey: {
          name: 'organization_setting_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'outbox_event',
        foreignKey: {
          name: 'outbox_event_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'password_reset_token',
        foreignKey: {
          name: 'password_reset_token_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'app_user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role',
        foreignKey: {
          name: 'role_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role_permission',
        foreignKey: {
          name: 'role_permission_organization_id_role_id_fkey',
          columns: ['organization_id', 'role_id'],
          references: { schema: 'public', table: 'role', columns: ['organization_id', 'id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role_permission',
        foreignKey: {
          name: 'role_permission_permission_id_fkey',
          columns: ['permission_id'],
          references: { schema: 'public', table: 'permission', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'rule_revision',
        foreignKey: {
          name: 'rule_revision_organization_id_rule_set_id_fkey',
          columns: ['organization_id', 'rule_set_id'],
          references: { schema: 'public', table: 'rule_set', columns: ['organization_id', 'id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'rule_set',
        foreignKey: {
          name: 'rule_set_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tournament',
        foreignKey: {
          name: 'tournament_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organization', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      rawSql({
        id: 'foundation.integrity_checks',
        label: 'Add foundation integrity checks',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [
          {
            description: 'foundation tables exist',
            sql: `SELECT to_regclass('public.tournament') IS NOT NULL
              AND to_regclass('public.event') IS NOT NULL AS "result"`,
          },
        ],
        execute: [
          {
            description: 'add tournament and event value checks',
            sql: `ALTER TABLE public.tournament
              ADD CONSTRAINT tournament_date_order_check CHECK (end_date >= start_date),
              ADD CONSTRAINT tournament_entry_window_check CHECK (entry_opens_at IS NULL OR entry_closes_at IS NULL OR entry_closes_at >= entry_opens_at),
              ADD CONSTRAINT tournament_rest_minutes_check CHECK (default_rest_minutes >= 0),
              ADD CONSTRAINT tournament_match_minutes_check CHECK (default_match_minutes > 0),
              ADD CONSTRAINT tournament_daily_match_limit_check CHECK (max_matches_per_day > 0);
            ALTER TABLE public.event
              ADD CONSTRAINT event_entry_limits_check CHECK (minimum_entries >= 2 AND (maximum_entries IS NULL OR maximum_entries >= minimum_entries));
            ALTER TABLE public.outbox_event
              ADD CONSTRAINT outbox_attempts_check CHECK (attempts >= 0);
            ALTER TABLE public.rule_revision
              ADD CONSTRAINT rule_revision_version_check CHECK (version > 0 AND schema_version > 0);`,
          },
        ],
        postcheck: [
          {
            description: 'foundation integrity checks exist',
            sql: `SELECT COUNT(*) = 8 AS "result"
              FROM pg_catalog.pg_constraint
              WHERE conname IN (
                'tournament_date_order_check',
                'tournament_entry_window_check',
                'tournament_rest_minutes_check',
                'tournament_match_minutes_check',
                'tournament_daily_match_limit_check',
                'event_entry_limits_check',
                'outbox_attempts_check',
                'rule_revision_version_check'
              )`,
          },
        ],
      }),
      rawSql({
        id: 'foundation.runtime_grants',
        label: 'Grant least-privilege runtime data access',
        operationClass: 'widening',
        target: { id: 'postgres' },
        precheck: [
          {
            description: 'runtime role exists',
            sql: `SELECT EXISTS (
              SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'maria_tennis_runtime'
            ) AS "result"`,
          },
        ],
        execute: [
          {
            description: 'grant runtime table and sequence privileges',
            sql: `GRANT USAGE ON SCHEMA public TO maria_tennis_runtime;
              GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO maria_tennis_runtime;
              GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO maria_tennis_runtime;
              REVOKE UPDATE, DELETE ON public.audit_log FROM maria_tennis_runtime;
              REVOKE UPDATE, DELETE ON public.rule_revision FROM maria_tennis_runtime;
              REVOKE DELETE ON public.outbox_event FROM maria_tennis_runtime;`,
          },
        ],
        postcheck: [
          {
            description: 'runtime role has required general table privileges',
            sql: `SELECT COALESCE(bool_and(
              has_table_privilege('maria_tennis_runtime', format('%I.%I', schemaname, tablename), 'SELECT')
              AND has_table_privilege('maria_tennis_runtime', format('%I.%I', schemaname, tablename), 'INSERT')
              AND (
                tablename IN ('audit_log', 'rule_revision')
                OR has_table_privilege('maria_tennis_runtime', format('%I.%I', schemaname, tablename), 'UPDATE')
              )
              AND (
                tablename IN ('audit_log', 'rule_revision', 'outbox_event')
                OR has_table_privilege('maria_tennis_runtime', format('%I.%I', schemaname, tablename), 'DELETE')
              )
            ), false) AS "result"
            FROM pg_catalog.pg_tables
            WHERE schemaname = 'public'`,
          },
          {
            description: 'runtime role cannot mutate protected history',
            sql: `SELECT
              NOT has_table_privilege('maria_tennis_runtime', 'public.audit_log', 'UPDATE')
              AND NOT has_table_privilege('maria_tennis_runtime', 'public.audit_log', 'DELETE')
              AND NOT has_table_privilege('maria_tennis_runtime', 'public.rule_revision', 'UPDATE')
              AND NOT has_table_privilege('maria_tennis_runtime', 'public.rule_revision', 'DELETE')
              AND NOT has_table_privilege('maria_tennis_runtime', 'public.outbox_event', 'DELETE')
              AS "result"`,
          },
        ],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
