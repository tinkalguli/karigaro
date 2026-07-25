# frozen_string_literal: true

# Append-only audit trail for admin actions (status changes, assignments,
# settings edits). `audited_changes` stores a before/after diff.
class CreateAuditLogs < ActiveRecord::Migration[8.0]
  def change
    create_table :audit_logs do |t|
      t.references :user, foreign_key: true
      t.references :auditable, polymorphic: true, null: false
      t.string :action, null: false
      t.jsonb :audited_changes, null: false, default: {}
      t.string :ip_address

      t.timestamps
    end

    add_index :audit_logs, :action
    add_index :audit_logs, :created_at
  end
end
