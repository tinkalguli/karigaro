# frozen_string_literal: true

# Payment ledger entry. Initially records the upfront tatkal fee; the
# metadata/external_reference columns are gateway-ready.
class Payment < ApplicationRecord
  STATUSES = %w[pending paid failed refunded].freeze
  METHODS = %w[cash upi card gateway].freeze

  belongs_to :booking

  validates :amount, numericality: { greater_than: 0 }
  validates :currency, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :payment_method, inclusion: { in: METHODS }, allow_nil: true

  scope :paid, -> { where(status: "paid") }

  def mark_paid!(method: nil, reference: nil)
    update!(status: "paid", payment_method: method || payment_method,
            external_reference: reference || external_reference, paid_at: Time.current)
  end
end
