# frozen_string_literal: true

# Runtime configuration (tatkal fee, booking cutoff hour, time slots, ...).
# Values are jsonb so a single table stores strings, numbers, booleans and
# structured data. Nothing business-configurable is hardcoded.
class CreateSettings < ActiveRecord::Migration[8.0]
  def change
    create_table :settings do |t|
      t.string :key, null: false
      t.jsonb :value
      t.string :value_type, null: false, default: "string"
      t.text :description

      t.timestamps
    end

    add_index :settings, :key, unique: true
  end
end
