# frozen_string_literal: true

# Service catalog (Electrician, WiFi & Internet Repair, and future services).
# New services are rows, not code: `examples` drives the marketing copy and
# `icon` is an identifier the frontend maps to an icon component.
class CreateServices < ActiveRecord::Migration[8.0]
  def change
    create_table :services do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.text :description
      t.string :icon
      t.jsonb :examples, null: false, default: []
      t.integer :position, null: false, default: 0
      t.boolean :active, null: false, default: true

      t.timestamps
    end

    add_index :services, :slug, unique: true
    add_index :services, %i[active position]
  end
end
