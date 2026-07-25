# frozen_string_literal: true

# People who book services. Identified by phone number (no login required).
# `user_id` links a customer to a login account once OTP auth ships.
class CreateCustomers < ActiveRecord::Migration[8.0]
  def change
    create_table :customers do |t|
      t.string :full_name, null: false
      t.string :phone, null: false
      t.string :whatsapp_number
      t.string :email
      t.references :user, foreign_key: true
      t.text :notes

      t.timestamps
    end

    add_index :customers, :phone, unique: true
    add_index :customers, :email
  end
end
