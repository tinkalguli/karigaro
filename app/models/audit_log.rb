# frozen_string_literal: true

# Append-only audit trail for sensitive actions (status changes, technician
# assignment, settings edits). Written by service objects via .record!.
class AuditLog < ApplicationRecord
  belongs_to :user, optional: true
  belongs_to :auditable, polymorphic: true

  validates :action, presence: true

  scope :recent_first, -> { order(created_at: :desc) }

  def self.record!(action:, auditable:, user: Current.user, changes: {}, ip: Current.ip_address)
    create!(action: action, auditable: auditable, user: user, audited_changes: changes, ip_address: ip)
  end
end
