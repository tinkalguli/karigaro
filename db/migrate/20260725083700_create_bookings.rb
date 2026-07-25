# frozen_string_literal: true

# Core booking record. Pricing is decided after on-site inspection, so no
# service price is stored — `tatkal_fee_amount` snapshots the configurable
# priority fee at booking time (0 for normal/contract bookings).
class CreateBookings < ActiveRecord::Migration[8.0]
  BOOKING_TYPES = %w[tatkal normal contract].freeze
  STATUSES = %w[pending confirmed assigned technician_on_way work_started completed cancelled].freeze

  def change
    create_table :bookings do |t|
      t.string :number, null: false
      t.references :customer, null: false, foreign_key: true
      t.references :service, null: false, foreign_key: true
      t.references :city, null: false, foreign_key: true
      t.references :technician, foreign_key: true
      t.string :booking_type, null: false
      t.string :status, null: false, default: "pending"
      t.date :preferred_date
      t.string :preferred_time_slot
      t.text :description, null: false
      t.text :admin_notes
      t.decimal :tatkal_fee_amount, precision: 10, scale: 2, null: false, default: 0
      t.datetime :confirmed_at
      t.datetime :assigned_at
      t.datetime :started_at
      t.datetime :completed_at
      t.datetime :cancelled_at
      t.string :cancellation_reason

      t.timestamps
    end

    add_index :bookings, :number, unique: true
    add_index :bookings, :status
    add_index :bookings, :booking_type
    add_index :bookings, :preferred_date
    add_index :bookings, :created_at
    add_index :bookings, %i[city_id status]

    add_check_constraint :bookings,
                         "booking_type IN (#{BOOKING_TYPES.map { |t| "'#{t}'" }.join(', ')})",
                         name: "bookings_booking_type_check"
    add_check_constraint :bookings,
                         "status IN (#{STATUSES.map { |s| "'#{s}'" }.join(', ')})",
                         name: "bookings_status_check"
  end
end
