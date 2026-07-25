# frozen_string_literal: true

# Payments ledger. Initially records the upfront tatkal fee; ready for a
# payment gateway (external_reference + metadata) and future invoicing.
class CreatePayments < ActiveRecord::Migration[8.0]
  STATUSES = %w[pending paid failed refunded].freeze

  def change
    create_table :payments do |t|
      t.references :booking, null: false, foreign_key: true
      t.decimal :amount, precision: 10, scale: 2, null: false
      t.string :currency, null: false, default: "INR"
      t.string :status, null: false, default: "pending"
      t.string :payment_method
      t.string :external_reference
      t.jsonb :metadata, null: false, default: {}
      t.datetime :paid_at

      t.timestamps
    end

    add_index :payments, :status
    add_index :payments, :external_reference
    add_check_constraint :payments,
                         "status IN (#{STATUSES.map { |s| "'#{s}'" }.join(', ')})",
                         name: "payments_status_check"
  end
end
