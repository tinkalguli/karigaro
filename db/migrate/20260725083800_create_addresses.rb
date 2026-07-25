# frozen_string_literal: true

# Polymorphic addresses. Today: one per booking. Future: saved customer
# addresses reuse the same table (addressable = Customer).
class CreateAddresses < ActiveRecord::Migration[8.0]
  def change
    create_table :addresses do |t|
      t.references :addressable, polymorphic: true, null: false
      t.references :city, null: false, foreign_key: true
      t.text :full_address, null: false
      t.string :landmark
      t.string :apartment_floor
      t.text :formatted_address
      t.decimal :latitude, precision: 10, scale: 6
      t.decimal :longitude, precision: 10, scale: 6

      t.timestamps
    end
  end
end
